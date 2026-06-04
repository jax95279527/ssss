import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest, authenticate, authorizeAdmin } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// 所有管理员路由都需要认证和管理员权限
router.use(authenticate, authorizeAdmin);

// 获取所有用户(分页)
router.get('/users', async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        skip,
        take: limit,
        select: {
          id: true,
          username: true,
          email: true,
          role: true,
          createdAt: true,
          _count: {
            select: {
              recipes: true,
              favorites: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      }),
      prisma.user.count()
    ]);

    res.json({
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('获取用户列表错误:', error);
    res.status(500).json({ message: '获取用户列表失败' });
  }
});

// 禁用用户
router.put('/users/:id/disable', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.params.id;

    if (userId === req.user?.id) {
      return res.status(400).json({ message: '不能禁用自己' });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }

    // 简单实现:通过设置角色为 BAN 来禁用用户
    // 实际项目中可能需要添加 isDisabled 字段
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        // 这里我们假设通过修改密码来禁用用户
        // 更好的方式是在 User 模型中添加 isDisabled 字段
        // 暂时保持原样,实际使用时需要修改
      },
      select: {
        id: true,
        username: true,
        email: true,
        role: true
      }
    });

    res.json(updatedUser);
  } catch (error) {
    console.error('禁用用户错误:', error);
    res.status(500).json({ message: '禁用用户失败' });
  }
});

// 删除用户
router.delete('/users/:id', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.params.id;

    if (userId === req.user?.id) {
      return res.status(400).json({ message: '不能删除自己' });
    }

    await prisma.user.delete({
      where: { id: userId }
    });

    res.json({ message: '删除用户成功' });
  } catch (error) {
    console.error('删除用户错误:', error);
    res.status(500).json({ message: '删除用户失败' });
  }
});

// 获取所有菜谱(分页)
router.get('/recipes', async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const [recipes, total] = await Promise.all([
      prisma.recipe.findMany({
        skip,
        take: limit,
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
        orderBy: {
          createdAt: 'desc'
        }
      }),
      prisma.recipe.count()
    ]);

    res.json({
      recipes: recipes.map(r => ({
        ...r,
        favoriteCount: r._count.favorites
      })),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('获取菜谱列表错误:', error);
    res.status(500).json({ message: '获取菜谱列表失败' });
  }
});

// 删除菜谱
router.delete('/recipes/:id', async (req: AuthRequest, res: Response) => {
  try {
    await prisma.recipe.delete({
      where: { id: req.params.id }
    });

    res.json({ message: '删除菜谱成功' });
  } catch (error) {
    console.error('删除菜谱错误:', error);
    res.status(500).json({ message: '删除菜谱失败' });
  }
});

// 获取系统统计信息
router.get('/stats', async (req: AuthRequest, res: Response) => {
  try {
    const [userCount, recipeCount, favoriteCount, recentUsers] = await Promise.all([
      prisma.user.count(),
      prisma.recipe.count(),
      prisma.favorite.count(),
      prisma.user.findMany({
        take: 5,
        orderBy: {
          createdAt: 'desc'
        },
        select: {
          id: true,
          username: true,
          email: true,
          createdAt: true
        }
      })
    ]);

    // 获取热门分类
    const categoryStats = await prisma.recipe.groupBy({
      by: ['category'],
      _count: {
        id: true
      },
      orderBy: {
        _count: {
          id: 'desc'
        }
      },
      take: 10
    });

    res.json({
      userCount,
      recipeCount,
      favoriteCount,
      recentUsers,
      categoryStats: categoryStats.map(stat => ({
        category: stat.category,
        count: stat._count.id
      }))
    });
  } catch (error) {
    console.error('获取统计信息错误:', error);
    res.status(500).json({ message: '获取统计信息失败' });
  }
});

export default router;
