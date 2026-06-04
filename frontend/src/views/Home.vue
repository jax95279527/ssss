<template>
  <div class="home">
    <div class="container">
      <!-- 轮播图 -->
      <el-carousel height="300px" class="carousel">
        <el-carousel-item v-for="item in carouselItems" :key="item.id">
          <div class="carousel-item" :style="{ backgroundImage: `url(${item.image})` }" @click="goToDetail(item.id)">
            <div class="carousel-content">
              <h2>{{ item.title }}</h2>
              <p>{{ item.description }}</p>
            </div>
          </div>
        </el-carousel-item>
      </el-carousel>

      <!-- 分类 Tab -->
      <div class="category-tabs">
        <el-tabs v-model="activeCategory" @tab-change="handleCategoryChange">
          <el-tab-pane label="全部" name="all"></el-tab-pane>
          <el-tab-pane label="家常菜" name="家常菜"></el-tab-pane>
          <el-tab-pane label="川菜" name="川菜"></el-tab-pane>
          <el-tab-pane label="海鲜" name="海鲜"></el-tab-pane>
          <el-tab-pane label="素菜" name="素菜"></el-tab-pane>
        </el-tabs>
      </div>

      <!-- 推荐菜谱 -->
      <div class="section" v-if="recommendations.length > 0">
        <h3 class="section-title">
          <el-icon><Star /></el-icon>
          为你推荐
        </h3>
        <el-row :gutter="20">
          <el-col
            v-for="recipe in recommendations"
            :key="recipe.id"
            :xs="12"
            :sm="8"
            :md="6"
            :lg="4"
          >
            <RecipeCard :recipe="recipe" @click="goToDetail(recipe.id)" />
          </el-col>
        </el-row>
      </div>

      <!-- 热门菜谱 -->
      <div class="section">
        <h3 class="section-title">
          <el-icon><HotWater /></el-icon>
          热门菜谱
        </h3>
        <el-row :gutter="20">
          <el-col
            v-for="recipe in trendingRecipes"
            :key="recipe.id"
            :xs="12"
            :sm="8"
            :md="6"
            :lg="4"
          >
            <RecipeCard :recipe="recipe" @click="goToDetail(recipe.id)" />
          </el-col>
        </el-row>
      </div>

      <!-- 加载更多 -->
      <div class="load-more" v-if="hasMore">
        <el-button :loading="loading" @click="loadMore">
          加载更多
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getTrendingRecipes, getRecipes, getRecommendations } from '@/api/recipe'
import RecipeCard from '@/components/RecipeCard.vue'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()

const activeCategory = ref('all')
const trendingRecipes = ref<any[]>([])
const recommendations = ref<any[]>([])
const loading = ref(false)
const currentPage = ref(1)
const hasMore = ref(true)

const carouselItems = ref([
  {
    id: 'recipe-13',
    title: '回锅肉',
    description: '川菜经典,香辣下饭',
    image: 'https://images.unsplash.com/photo-1553621042-f6e147245754?w=800'
  },
  {
    id: 'recipe-3',
    title: '宫保鸡丁',
    description: '川菜经典,酸甜可口',
    image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=800'
  },
  {
    id: 'recipe-2',
    title: '清蒸鱼',
    description: '健康美味,营养丰富',
    image: 'https://images.unsplash.com/photo-1553621042-f6e147245754?w=800'
  }
])

const loadTrendingRecipes = async () => {
  try {
    const data = await getTrendingRecipes()
    trendingRecipes.value = data
  } catch (error) {
    console.error('加载热门菜谱失败:', error)
  }
}

const loadRecommendations = async () => {
  if (!userStore.isLoggedIn) return

  try {
    const data = await getRecommendations()
    recommendations.value = data
  } catch (error) {
    console.error('加载推荐失败:', error)
  }
}

const loadRecipes = async (page: number = 1) => {
  try {
    loading.value = true
    const data = await getRecipes({
      page,
      limit: 12,
      category: activeCategory.value
    })

    if (page === 1) {
      trendingRecipes.value = data.recipes
    } else {
      trendingRecipes.value.push(...data.recipes)
    }

    currentPage.value = page
    hasMore.value = page < data.pagination.pages
  } catch (error) {
    console.error('加载菜谱失败:', error)
  } finally {
    loading.value = false
  }
}

const handleCategoryChange = () => {
  currentPage.value = 1
  trendingRecipes.value = []
  loadRecipes(1)
}

const loadMore = () => {
  loadRecipes(currentPage.value + 1)
}

const goToDetail = (id: string) => {
  router.push(`/recipe/${id}`)
}

onMounted(() => {
  loadTrendingRecipes()
  loadRecommendations()
})
</script>

<style scoped lang="scss">
.home {
  .carousel {
    margin-bottom: 30px;
    border-radius: 12px;
    overflow: hidden;

    .carousel-item {
      width: 100%;
      height: 100%;
      background-size: cover;
      background-position: center;
      position: relative;
      cursor: pointer;

      &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.3);
      }

      .carousel-content {
        position: absolute;
        bottom: 60px;
        left: 60px;
        right: 60px;
        color: white;
        z-index: 1;

        h2 {
          font-size: 36px;
          margin-bottom: 12px;
          text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
        }

        p {
          font-size: 18px;
          text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.5);
        }
      }
    }
  }

  .category-tabs {
    margin-bottom: 30px;

    :deep(.el-tabs__nav-wrap) {
      padding: 0 20px;
    }

    :deep(.el-tabs__item) {
      font-size: 16px;
    }
  }

  .section {
    margin-bottom: 40px;

    .section-title {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 20px;
      font-size: 24px;
      color: #333;
    }
  }

  .load-more {
    text-align: center;
    padding: 20px 0;
  }
}

@media (max-width: 768px) {
  .home {
    .carousel {
      height: 200px;

      .carousel-item {
        .carousel-content {
          bottom: 20px;
          left: 20px;
          right: 20px;

          h2 {
            font-size: 24px;
          }

          p {
            font-size: 14px;
          }
        }
      }
    }
  }
}
</style>
