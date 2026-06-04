<template>
  <div class="recipe-detail" v-loading="loading">
    <div class="container" v-if="recipe">
      <!-- 菜谱图片 -->
      <div class="recipe-header">
        <div class="recipe-image">
          <el-image
            v-if="recipe.image"
            :src="getImageUrl(recipe.image)"
            fit="cover"
          >
            <template #error>
              <div class="image-placeholder">
                <el-icon><Picture /></el-icon>
              </div>
            </template>
          </el-image>
          <div v-else class="image-placeholder">
            <el-icon><Picture /></el-icon>
          </div>
        </div>
        <div class="recipe-header-info">
          <div class="recipe-meta">
            <el-tag>{{ recipe.category }}</el-tag>
            <el-tag :type="getDifficultyType(recipe.difficulty)">
              {{ recipe.difficulty }}
            </el-tag>
          </div>
          <h1 class="recipe-title">{{ recipe.title }}</h1>
          <div class="recipe-stats">
            <div class="stat-item">
              <el-icon><Clock /></el-icon>
              <span>{{ recipe.time }} 分钟</span>
            </div>
            <div class="stat-item">
              <el-icon><Heart /></el-icon>
              <span>{{ recipe.favoriteCount || recipe.likes }} 收藏</span>
            </div>
            <div class="stat-item">
              <el-icon><User /></el-icon>
              <span>{{ recipe.user?.username }}</span>
            </div>
          </div>
          <div class="recipe-actions">
            <el-button
              :type="isLiked ? 'danger' : 'default'"
              :icon="isLiked ? 'heart' : 'HeartFilled'"
              @click="toggleLike"
            >
              {{ isLiked ? '已收藏' : '收藏' }}
            </el-button>
            <el-button @click="$router.go(-1)">
              <el-icon><Back /></el-icon>
              返回
            </el-button>
          </div>
        </div>
      </div>

      <!-- 食材和步骤 -->
      <el-row :gutter="24">
        <el-col :xs="24" :md="10">
          <div class="section">
            <h3 class="section-title">所需食材</h3>
            <div class="ingredients-list">
              <el-tag
                v-for="(item, index) in ingredients"
                :key="index"
                class="ingredient-item"
                size="large"
              >
                {{ item }}
              </el-tag>
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :md="14">
          <div class="section">
            <h3 class="section-title">制作步骤</h3>
            <div class="steps-list">
              <div v-for="(step, index) in steps" :key="index" class="step-item">
                <div class="step-number">{{ index + 1 }}</div>
                <div class="step-content">{{ step }}</div>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getRecipeDetail, toggleLike as toggleLikeApi } from '@/api/recipe'
import { useUserStore } from '@/stores/user'
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const loading = ref(false)
const recipe = ref<any>(null)
const isLiked = ref(false)

const ingredients = computed(() => {
  if (!recipe.value) return []
  try {
    return JSON.parse(recipe.value.ingredients)
  } catch {
    return []
  }
})

const steps = computed(() => {
  if (!recipe.value) return []
  try {
    return JSON.parse(recipe.value.steps)
  } catch {
    return []
  }
})

const getImageUrl = (path: string) => {
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path
  }
  return path
}

const getDifficultyType = (difficulty: string) => {
  switch (difficulty) {
    case '简单':
      return 'success'
    case '中等':
      return 'warning'
    case '困难':
      return 'danger'
    default:
      return 'info'
  }
}

const toggleLike = async () => {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }

  try {
    const res = await toggleLikeApi(route.params.id as string)
    isLiked.value = res.liked
    if (recipe.value) {
      recipe.value.likes = res.likes
    }
    ElMessage.success(isLiked.value ? '已收藏' : '已取消收藏')
  } catch (error) {
    console.error('操作失败:', error)
  }
}

const loadRecipe = async () => {
  try {
    loading.value = true
    const data = await getRecipeDetail(route.params.id as string)
    recipe.value = data
    // 检查是否已收藏
    // 这里可以添加逻辑检查当前用户是否收藏了该菜谱
  } catch (error) {
    console.error('加载菜谱失败:', error)
    ElMessage.error('加载菜谱失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadRecipe()
})
</script>

<style scoped lang="scss">
.recipe-detail {
  .recipe-header {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 30px;
    margin-bottom: 40px;

    @media (max-width: 768px) {
      grid-template-columns: 1fr;
    }

    .recipe-image {
      width: 100%;
      height: 400px;
      border-radius: 12px;
      overflow: hidden;

      @media (max-width: 768px) {
        height: 300px;
      }

      .el-image {
        width: 100%;
        height: 100%;
      }

      .image-placeholder {
        width: 100%;
        height: 100%;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 64px;
      }
    }

    .recipe-header-info {
      display: flex;
      flex-direction: column;

      .recipe-meta {
        display: flex;
        gap: 8px;
        margin-bottom: 16px;
      }

      .recipe-title {
        font-size: 32px;
        margin: 0 0 20px 0;
        color: #333;
      }

      .recipe-stats {
        display: flex;
        gap: 24px;
        margin-bottom: 24px;
        font-size: 16px;
        color: #666;

        .stat-item {
          display: flex;
          align-items: center;
          gap: 8px;
        }
      }

      .recipe-actions {
        display: flex;
        gap: 12px;
        margin-top: auto;
      }
    }
  }

  .section {
    background: white;
    padding: 24px;
    border-radius: 8px;
    margin-bottom: 24px;

    .section-title {
      margin: 0 0 20px 0;
      font-size: 20px;
      color: #333;
    }

    .ingredients-list {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;

      .ingredient-item {
        padding: 12px 20px;
        font-size: 14px;
      }
    }

    .steps-list {
      .step-item {
        display: flex;
        gap: 16px;
        margin-bottom: 20px;

        &:last-child {
          margin-bottom: 0;
        }

        .step-number {
          flex-shrink: 0;
          width: 32px;
          height: 32px;
          background: #ff6b6b;
          color: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
        }

        .step-content {
          flex: 1;
          line-height: 32px;
          color: #666;
        }
      }
    }
  }
}
</style>
