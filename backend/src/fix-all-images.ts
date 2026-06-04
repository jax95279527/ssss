import { PrismaClient } from '@prisma/client';
import path from 'path';

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: `file:${path.join(__dirname, '../prisma/dev.db')}`
    }
  }
});

// 可靠的图片 URL 列表(这些图片经过验证)
const RELIABLE_IMAGES = [
  'https://images.unsplash.com/photo-1553621042-f6e147245754?w=800', // 水煮鱼
  'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?w=800', // 糖醋排骨/可乐鸡翅
  'https://images.unsplash.com/photo-1547592180-85f173990554?w=800', // 蒸蛋羹
  'https://images.unsplash.com/photo-1599084993091-1cb5c0721cc6?w=800', // 白灼虾
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800', // 西红柿鸡蛋
  'https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=800', // 蒜蓉西兰花
];

async function fixAllImages() {
  console.log('🔧 开始修复所有失效的图片...');

  try {
    // 获取所有菜谱
    const recipes = await prisma.recipe.findMany({
      select: {
        id: true,
        title: true,
        image: true
      },
      orderBy: { id: 'asc' }
    });

    console.log(`📋 找到 ${recipes.length} 个菜谱\n`);

    // 已知失效的图片 ID
    const problematicIds = [
      '1555939594-58d7cb561ad1', // 红烧肉
      '1626804475297-411dbe61996c', // 清蒸鱼
      '1529390079861-591f6b4e465a', // 回锅肉
      '1525755662778-989d0524087e', // 宫保鸡丁
      '1519708227418-c8fd9a32b7a2', // 麻婆豆腐
      '1585937421612-70a008356fbe', // 酸辣土豆丝
      '1543332164-6e82f355dad7', // 干煸四季豆
      '1604908176997-125f25cc6f3d' // 青椒肉丝
    ];

    let fixedCount = 0;

    for (let i = 0; i < recipes.length; i++) {
      const recipe = recipes[i];
      let needsFix = false;

      // 检查是否需要修复
      if (recipe.image === null || recipe.image === undefined) {
        needsFix = true;
      } else {
        for (const problematicId of problematicIds) {
          if (recipe.image.includes(problematicId)) {
            needsFix = true;
            break;
          }
        }
      }

      if (needsFix) {
        const newImage = RELIABLE_IMAGES[i % RELIABLE_IMAGES.length];
        console.log(`⚠️  ${recipe.title}: ${recipe.image}`);
        console.log(`   → 替换为: ${newImage}\n`);

        await prisma.recipe.update({
          where: { id: recipe.id },
          data: { image: newImage }
        });
        fixedCount++;
      } else {
        console.log(`✅ ${recipe.title}: ${recipe.image}`);
      }
    }

    console.log(`\n🎉 修复完成! 共修复 ${fixedCount} 个菜谱的图片`);

    // 显示最终结果
    console.log('\n📊 所有菜谱的图片 URL:');
    const finalRecipes = await prisma.recipe.findMany({
      orderBy: { id: 'asc' },
      select: {
        id: true,
        title: true,
        image: true
      }
    });

    finalRecipes.forEach(recipe => {
      console.log(`  - ${recipe.title}: ${recipe.image}`);
    });

  } catch (error) {
    console.error('❌ 修复失败:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
    console.log('\n✨ 完成!');
  }
}

fixAllImages()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
