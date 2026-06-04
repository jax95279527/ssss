import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest, authenticate } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// 获取当前用户信息
router.get('/me', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: '未授权' });
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        createdAt: true,
        _count: {
          select: {
            recipes: true,
            favorites: true,
            viewHistory: true
          }
        }
      }
    });

    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }

    res.json(user);
  } catch (error) {
    console.error('获取用户信息错误:', error);
    res.status(500).json({ message: '获取用户信息失败' });
  }
});

// 获取用户的收藏列表
router.get('/favorites', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: '未授权' });
    }

    const favorites = await prisma.favorite.findMany({
      where: { userId: req.user.id },
      include: {
        recipe: {
          include: {
            user: {
              select: {
                id: true,
                username: true
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.json(favorites.map(f => f.recipe));
  } catch (error) {
    console.error('获取收藏列表错误:', error);
    res.status(500).json({ message: '获取收藏列表失败' });
  }
});

// 获取用户发布的菜谱
router.get('/recipes', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: '未授权' });
    }

    const recipes = await prisma.recipe.findMany({
      where: { userId: req.user.id },
      include: {
        _count: {
          select: { favorites: true }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.json(recipes.map(r => ({
      ...r,
      favoriteCount: r._count.favorites
    })));
  } catch (error) {
    console.error('获取用户菜谱错误:', error);
    res.status(500).json({ message: '获取用户菜谱失败' });
  }
});

// 获取用户浏览历史
router.get('/history', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: '未授权' });
    }

    const history = await prisma.viewHistory.findMany({
      where: { userId: req.user.id },
      include: {
        recipe: {
          include: {
            user: {
              select: {
                id: true,
                username: true
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 50
    });

    res.json(history.map(h => h.recipe));
  } catch (error) {
    console.error('获取浏览历史错误:', error);
    res.status(500).json({ message: '获取浏览历史失败' });
  }
});

// 个性化推荐(基于用户收藏的菜谱分类)
router.get('/recommendations', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: '未授权' });
    }

    // 获取用户收藏的菜谱
    const favorites = await prisma.favorite.findMany({
      where: { userId: req.user.id },
      include: {
        recipe: {
          select: {
            category: true
          }
        }
      }
    });

    // 提取用户偏好的分类
    const categories = favorites.map(f => f.recipe.category);
    const categoryCounts = categories.reduce((acc, cat) => {
      acc[cat] = (acc[cat] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // 按偏好分类排序
    const sortedCategories = Object.entries(categoryCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([cat]) => cat);

    // 如果没有收藏,返回热门菜谱
    if (sortedCategories.length === 0) {
      const hotRecipes = await prisma.recipe.findMany({
        take: 10,
        include: {
          user: {
            select: {
              id: true,
              username: true
            }
          },
          _count: {
            select: { favorites: true }
          }
        },
        orderBy: [
          { likes: 'desc' },
          { createdAt: 'desc' }
        ]
      });

      return res.json(hotRecipes.map(r => ({
        ...r,
        favoriteCount: r._count.favorites
      })));
    }

    // 根据偏好分类推荐菜谱(排除已收藏的)
    const favoriteRecipeIds = favorites.map(f => f.recipeId);
    const recommendedRecipes = await prisma.recipe.findMany({
      where: {
        category: {
          in: sortedCategories.slice(0, 3) // 取前3个偏好分类
        },
        id: {
          notIn: favoriteRecipeIds
        }
      },
      take: 10,
      include: {
        user: {
          select: {
            id: true,
            username: true
          }
        },
        _count: {
          select: { favorites: true }
        }
      },
      orderBy: [
        { likes: 'desc' },
        { createdAt: 'desc' }
      ]
    });

    res.json(recommendedRecipes.map(r => ({
      ...r,
      favoriteCount: r._count.favorites
    })));
  } catch (error) {
    console.error('获取推荐错误:', error);
    res.status(500).json({ message: '获取推荐失败' });
  }
});

export default router;
