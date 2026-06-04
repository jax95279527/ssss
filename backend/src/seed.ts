import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 开始初始化演示数据...');

  // 创建管理员用户
  const hashedPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      email: 'admin@example.com',
      password: hashedPassword,
      role: 'ADMIN'
    }
  });

  // 创建普通用户
  const user = await prisma.user.upsert({
    where: { username: 'user' },
    update: {},
    create: {
      username: 'user',
      email: 'user@example.com',
      password: await bcrypt.hash('user123', 10),
      role: 'USER'
    }
  });

  console.log('✅ 用户创建成功');

  // 演示菜谱数据
  const recipes = [
    {
      title: '红烧肉',
      ingredients: JSON.stringify([
        '五花肉 500g',
        '冰糖 30g',
        '生抽 2勺',
        '老抽 1勺',
        '料酒 1勺',
        '生姜 3片',
        '八角 2个'
      ]),
      steps: JSON.stringify([
        '五花肉切块,焯水去血沫',
        '热锅下冰糖,炒出糖色',
        '下肉块翻炒上色',
        '加入生抽、老抽、料酒调味',
        '加水没过肉块,大火烧开转小火炖煮1小时',
        '大火收汁即可'
      ]),
      image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800',
      time: 60,
      difficulty: '中等',
      category: '家常菜',
      likes: 120
    },
    {
      title: '清蒸鱼',
      ingredients: JSON.stringify([
        '鲈鱼 1条',
        '葱 2根',
        '姜 1块',
        '蒸鱼豉油 3勺',
        '料酒 1勺'
      ]),
      steps: JSON.stringify([
        '鲈鱼处理干净,两面划花刀',
        '鱼身抹盐和料酒腌制10分钟',
        '鱼身上铺姜片和葱段',
        '蒸锅水开后上锅蒸8-10分钟',
        '倒掉汤汁,淋上蒸鱼豉油',
        '热油浇在鱼身上即可'
      ]),
      image: 'https://images.unsplash.com/photo-1553621042-f6e147245754?w=800',
      time: 15,
      difficulty: '简单',
      category: '海鲜',
      likes: 89
    },
    {
      title: '宫保鸡丁',
      ingredients: JSON.stringify([
        '鸡胸肉 300g',
        '花生米 50g',
        '干辣椒 10个',
        '葱 1根',
        '花椒 1勺',
        '糖 1勺',
        '醋 1勺',
        '生抽 1勺'
      ]),
      steps: JSON.stringify([
        '鸡胸肉切丁,用盐和料酒腌制',
        '调宫保汁:糖、醋、生抽、淀粉混合',
        '花生米炸酥备用',
        '炒花椒和干辣椒出香味',
        '下鸡丁炒至变色',
        '倒入宫保汁,加入花生米炒匀即可'
      ]),
      image: 'https://images.unsplash.com/photo-1525755662778-989d0524087e?w=800',
      time: 20,
      difficulty: '中等',
      category: '川菜',
      likes: 156
    },
    {
      title: '西红柿鸡蛋',
      ingredients: JSON.stringify([
        '西红柿 3个',
        '鸡蛋 4个',
        '葱 1根',
        '盐 适量',
        '糖 少许'
      ]),
      steps: JSON.stringify([
        '西红柿切块,鸡蛋打散',
        '热锅下鸡蛋炒熟盛起',
        '另起锅下葱花爆香',
        '下西红柿炒出汁水',
        '加入鸡蛋翻炒',
        '加盐和少许糖调味即可'
      ]),
      image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800',
      time: 10,
      difficulty: '简单',
      category: '家常菜',
      likes: 234
    },
    {
      title: '糖醋排骨',
      ingredients: JSON.stringify([
        '排骨 500g',
        '冰糖 40g',
        '醋 2勺',
        '生抽 1勺',
        '料酒 1勺',
        '生姜 3片'
      ]),
      steps: JSON.stringify([
        '排骨焯水去血沫',
        '热锅下冰糖炒糖色',
        '下排骨翻炒上色',
        '加入料酒、生抽、醋',
        '加水没过排骨',
        '大火烧开转小火炖40分钟',
        '收汁即可'
      ]),
      image: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?w=800',
      time: 50,
      difficulty: '中等',
      category: '家常菜',
      likes: 178
    },
    {
      title: '麻婆豆腐',
      ingredients: JSON.stringify([
        '嫩豆腐 1块',
        '肉末 100g',
        '豆瓣酱 1勺',
        '花椒粉 1勺',
        '蒜 3瓣',
        '葱 1根'
      ]),
      steps: JSON.stringify([
        '豆腐切块焯水',
        '热锅炒肉末',
        '加豆瓣酱炒出红油',
        '加蒜炒香',
        '加水和豆腐煮5分钟',
        '勾芡撒花椒粉和葱花'
      ]),
      image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=800',
      time: 15,
      difficulty: '简单',
      category: '川菜',
      likes: 198
    },
    {
      title: '蒜蓉西兰花',
      ingredients: JSON.stringify([
        '西兰花 1个',
        '蒜 5瓣',
        '盐 适量',
        '生抽 1勺',
        '油 适量'
      ]),
      steps: JSON.stringify([
        '西兰花切小朵焯水',
        '蒜切末',
        '热锅爆香蒜末',
        '下西兰花翻炒',
        '加盐和生抽调味即可'
      ]),
      image: 'https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=800',
      time: 8,
      difficulty: '简单',
      category: '素菜',
      likes: 87
    },
    {
      title: '酸辣土豆丝',
      ingredients: JSON.stringify([
        '土豆 2个',
        '干辣椒 5个',
        '醋 2勺',
        '盐 适量',
        '蒜 2瓣',
        '葱 1根'
      ]),
      steps: JSON.stringify([
        '土豆切丝泡水去除淀粉',
        '干辣椒切段,蒜切片',
        '热锅爆香干辣椒和蒜片',
        '下土豆丝大火翻炒',
        '加醋和盐调味即可'
      ]),
      image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800',
      time: 10,
      difficulty: '简单',
      category: '素菜',
      likes: 145
    },
    {
      title: '水煮鱼',
      ingredients: JSON.stringify([
        '草鱼 1条',
        '豆芽 200g',
        '火锅底料 50g',
        '干辣椒 20个',
        '花椒 2勺',
        '蒜 5瓣',
        '姜 3片'
      ]),
      steps: JSON.stringify([
        '鱼肉切片用盐和料酒腌制',
        '豆芽焯水铺在碗底',
        '热锅下火锅底料炒香',
        '加水煮开,下鱼片煮熟',
        '连汤倒入碗中',
        '撒上干辣椒和花椒',
        '热油浇在表面即可'
      ]),
      image: 'https://images.unsplash.com/photo-1553621042-f6e147245754?w=800',
      time: 30,
      difficulty: '困难',
      category: '川菜',
      likes: 267
    },
    {
      title: '可乐鸡翅',
      ingredients: JSON.stringify([
        '鸡翅 10个',
        '可乐 1罐',
        '生抽 2勺',
        '老抽 1勺',
        '姜 3片',
        '料酒 1勺'
      ]),
      steps: JSON.stringify([
        '鸡翅焯水',
        '热锅下鸡翅煎至两面金黄',
        '加姜片和料酒爆香',
        '加可乐、生抽、老抽',
        '大火烧开转小火炖20分钟',
        '大火收汁即可'
      ]),
      image: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?w=800',
      time: 30,
      difficulty: '简单',
      category: '家常菜',
      likes: 312
    },
    {
      title: '干煸四季豆',
      ingredients: JSON.stringify([
        '四季豆 500g',
        '肉末 100g',
        '干辣椒 8个',
        '蒜 3瓣',
        '芽菜 50g',
        '生抽 1勺'
      ]),
      steps: JSON.stringify([
        '四季豆掰段炸制',
        '热锅炒肉末',
        '加干辣椒、蒜片爆香',
        '下四季豆翻炒',
        '加芽菜和生抽调味'
      ]),
      image: 'https://images.unsplash.com/photo-1543332164-6e82f355dad7?w=800',
      time: 20,
      difficulty: '中等',
      category: '川菜',
      likes: 134
    },
    {
      title: '白灼虾',
      ingredients: JSON.stringify([
        '虾 500g',
        '姜 3片',
        '葱 2根',
        '料酒 1勺',
        '生抽 2勺',
        '醋 1勺'
      ]),
      steps: JSON.stringify([
        '虾处理干净,去虾线',
        '调蘸料:生抽加醋',
        '锅中加水,放姜片、葱段、料酒',
        '水开后下虾煮3分钟',
        '捞起沥干即可蘸料食用'
      ]),
      image: 'https://images.unsplash.com/photo-1599084993091-1cb5c0721cc6?w=800',
      time: 10,
      difficulty: '简单',
      category: '海鲜',
      likes: 189
    },
    {
      title: '回锅肉',
      ingredients: JSON.stringify([
        '五花肉 400g',
        '豆瓣酱 1勺',
        '青蒜 2根',
        '姜 2片',
        '蒜 3瓣',
        '甜面酱 1勺'
      ]),
      steps: JSON.stringify([
        '五花肉煮至八成熟,切片',
        '热锅煸炒肉片出油',
        '加豆瓣酱和甜面酱炒香',
        '加姜蒜片爆香',
        '下青蒜翻炒即可'
      ]),
      image: 'https://images.unsplash.com/photo-1553621042-f6e147245754?w=800',
      time: 25,
      difficulty: '中等',
      category: '川菜',
      likes: 223
    },
    {
      title: '青椒肉丝',
      ingredients: JSON.stringify([
        '猪肉丝 200g',
        '青椒 2个',
        '蒜 2瓣',
        '生抽 2勺',
        '料酒 1勺',
        '淀粉 1勺'
      ]),
      steps: JSON.stringify([
        '肉丝用料酒和淀粉腌制',
        '青椒切丝',
        '热锅炒肉丝盛起',
        '另起锅爆香蒜片',
        '下青椒丝翻炒',
        '加肉丝和生抽调味即可'
      ]),
      image: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=800',
      time: 15,
      difficulty: '简单',
      category: '家常菜',
      likes: 167
    },
    {
      title: '蒸蛋羹',
      ingredients: JSON.stringify([
        '鸡蛋 3个',
        '温水 200ml',
        '盐 少许',
        '香油 几滴',
        '生抽 1勺'
      ]),
      steps: JSON.stringify([
        '鸡蛋打散',
        '加温水和少许盐',
        '过筛去泡沫',
        '上锅蒸8-10分钟',
        '淋生抽和香油即可'
      ]),
      image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=800',
      time: 12,
      difficulty: '简单',
      category: '家常菜',
      likes: 201
    }
  ];

  // 创建菜谱
  for (let i = 0; i < recipes.length; i++) {
    const recipe = recipes[i];
    await prisma.recipe.upsert({
      where: { id: `recipe-${i + 1}` },
      update: {},
      create: {
        id: `recipe-${i + 1}`,
        ...recipe,
        userId: user.id
      }
    });
  }

  console.log('✅ 演示菜谱创建成功');
  console.log('🎉 初始化完成!');
  console.log('\n默认账号:');
  console.log('管理员: admin / admin123');
  console.log('普通用户: user / user123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
