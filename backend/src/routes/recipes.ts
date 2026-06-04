import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import { PrismaClient } from '@prisma/client';
import { AuthRequest, authenticate } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// 配置文件上传
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype) {
      return cb(null, true);
    }
    cb(new Error('只允许上传图片文件'));
  }
});

// 获取所有菜谱(分页、过滤、搜索)
router.get('/', async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 12;
    const category = req.query.category as string;
    const difficulty = req.query.difficulty as string;
    const search = req.query.search as string;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (category && category !== 'all') {
      where.category = category;
    }

    if (difficulty && difficulty !== 'all') {
      where.difficulty = difficulty;
    }

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { category: { contains: search } }
      ];
    }

    const [recipes, total] = await Promise.all([
      prisma.recipe.findMany({
        where,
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
      prisma.recipe.count({ where })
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
    console.error('获取菜谱错误:', error);
    res.status(500).json({ message: '获取菜谱失败' });
  }
});

// 获取单个菜谱详情
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const recipe = await prisma.recipe.findUnique({
      where: { id: req.params.id },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true
          }
        },
        _count: {
          select: { favorites: true }
        }
      }
    });

    if (!recipe) {
      return res.status(404).json({ message: '菜谱不存在' });
    }

    // 记录浏览历史(如果用户已登录)
    const authHeader = req.headers.authorization;
    if (authHeader) {
      try {
        const token = authHeader.replace('Bearer ', '');
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
        if (decoded.id) {
          await prisma.viewHistory.create({
            data: {
              userId: decoded.id,
              recipeId: recipe.id
            }
          });
        }
      } catch (error) {
        // Token 无效，忽略
      }
    }

    res.json({
      ...recipe,
      favoriteCount: recipe._count.favorites
    });
  } catch (error) {
    console.error('获取菜谱详情错误:', error);
    res.status(500).json({ message: '获取菜谱详情失败' });
  }
});

// 创建菜谱(需要登录)
router.post('/', authenticate, upload.single('image'), async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: '未授权' });
    }

    const { title, ingredients, steps, time, difficulty, category } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : null;

    // 验证输入
    if (!title || !ingredients || !steps || !time || !difficulty || !category) {
      return res.status(400).json({ message: '请填写所有必填字段' });
    }

    const recipe = await prisma.recipe.create({
      data: {
        title,
        ingredients: typeof ingredients === 'string' ? ingredients : JSON.stringify(ingredients),
        steps: typeof steps === 'string' ? steps : JSON.stringify(steps),
        image,
        time: parseInt(time),
        difficulty,
        category,
        userId: req.user.id
      },
      include: {
        user: {
          select: {
            id: true,
            username: true
          }
        }
      }
    });

    res.status(201).json(recipe);
  } catch (error) {
    console.error('创建菜谱错误:', error);
    res.status(500).json({ message: '创建菜谱失败' });
  }
});

// 更新菜谱
router.put('/:id', authenticate, upload.single('image'), async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: '未授权' });
    }

    const recipe = await prisma.recipe.findUnique({
      where: { id: req.params.id }
    });

    if (!recipe) {
      return res.status(404).json({ message: '菜谱不存在' });
    }

    // 检查权限: 只能修改自己的菜谱,或管理员可以修改所有
    if (recipe.userId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: '无权修改此菜谱' });
    }

    const { title, ingredients, steps, time, difficulty, category } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : recipe.image;

    const updatedRecipe = await prisma.recipe.update({
      where: { id: req.params.id },
      data: {
        title,
        ingredients: typeof ingredients === 'string' ? ingredients : JSON.stringify(ingredients),
        steps: typeof steps === 'string' ? steps : JSON.stringify(steps),
        image,
        time: parseInt(time),
        difficulty,
        category
      },
      include: {
        user: {
          select: {
            id: true,
            username: true
          }
        }
      }
    });

    res.json(updatedRecipe);
  } catch (error) {
    console.error('更新菜谱错误:', error);
    res.status(500).json({ message: '更新菜谱失败' });
  }
});

// 删除菜谱
router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: '未授权' });
    }

    const recipe = await prisma.recipe.findUnique({
      where: { id: req.params.id }
    });

    if (!recipe) {
      return res.status(404).json({ message: '菜谱不存在' });
    }

    // 检查权限: 只能删除自己的菜谱,或管理员可以删除所有
    if (recipe.userId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: '无权删除此菜谱' });
    }

    await prisma.recipe.delete({
      where: { id: req.params.id }
    });

    res.json({ message: '删除成功' });
  } catch (error) {
    console.error('删除菜谱错误:', error);
    res.status(500).json({ message: '删除菜谱失败' });
  }
});

// 点赞/取消点赞菜谱
router.post('/:id/like', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: '未授权' });
    }

    const recipe = await prisma.recipe.findUnique({
      where: { id: req.params.id }
    });

    if (!recipe) {
      return res.status(404).json({ message: '菜谱不存在' });
    }

    // 检查是否已收藏
    const favorite = await prisma.favorite.findUnique({
      where: {
        userId_recipeId: {
          userId: req.user.id,
          recipeId: req.params.id
        }
      }
    });

    if (favorite) {
      // 取消点赞
      await prisma.favorite.delete({
        where: { id: favorite.id }
      });

      await prisma.recipe.update({
        where: { id: req.params.id },
        data: { likes: recipe.likes - 1 }
      });

      res.json({ liked: false, likes: recipe.likes - 1 });
    } else {
      // 点赞
      await prisma.favorite.create({
        data: {
          userId: req.user.id,
          recipeId: req.params.id
        }
      });

      await prisma.recipe.update({
        where: { id: req.params.id },
        data: { likes: recipe.likes + 1 }
      });

      res.json({ liked: true, likes: recipe.likes + 1 });
    }
  } catch (error) {
    console.error('点赞错误:', error);
    res.status(500).json({ message: '点赞失败' });
  }
});

// 获取热门菜谱
router.get('/trending/list', async (req: Request, res: Response) => {
  try {
    const recipes = await prisma.recipe.findMany({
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

    res.json(recipes.map(r => ({
      ...r,
      favoriteCount: r._count.favorites
    })));
  } catch (error) {
    console.error('获取热门菜谱错误:', error);
    res.status(500).json({ message: '获取热门菜谱失败' });
  }
});

export default router;
