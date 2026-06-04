<template>
  <div class="profile">
    <div class="container">
      <!-- 用户信息卡片 -->
      <el-card class="user-card">
        <div class="user-info">
          <el-avatar :size="80" :icon="UserFilled" />
          <div class="user-details">
            <h2>{{ userInfo?.username }}</h2>
            <p class="user-email">{{ userInfo?.email }}</p>
            <el-tag :type="userInfo?.role === 'ADMIN' ? 'danger' : 'primary'">
              {{ userInfo?.role === 'ADMIN' ? '管理员' : '普通用户' }}
            </el-tag>
          </div>
        </div>
        <div class="user-stats">
          <div class="stat-item">
            <div class="stat-value">{{ userInfo?._count?.recipes || 0 }}</div>
            <div class="stat-label">发布</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ userInfo?._count?.favorites || 0 }}</div>
            <div class="stat-label">收藏</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ userInfo?._count?.viewHistory || 0 }}</div>
            <div class="stat-label">浏览</div>
          </div>
        </div>
      </el-card>

      <!-- 内容 Tab -->
      <el-tabs v-model="activeTab">
        <el-tab-pane label="我的收藏" name="favorites">
          <div class="content-section">
            <el-empty v-if="favorites.length === 0" description="暂无收藏" />
            <el-row :gutter="20" v-else>
              <el-col
                v-for="recipe in favorites"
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
        </el-tab-pane>

        <el-tab-pane label="我的发布" name="recipes">
          <div class="content-section">
            <el-empty v-if="myRecipes.length === 0" description="还没有发布菜谱">
              <el-button type="primary" @click="$router.push('/recipe/edit')">
                发布菜谱
              </el-button>
            </el-empty>
            <el-row :gutter="20" v-else>
              <el-col
                v-for="recipe in myRecipes"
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
        </el-tab-pane>

        <el-tab-pane label="浏览历史" name="history">
          <div class="content-section">
            <el-empty v-if="viewHistory.length === 0" description="暂无浏览历史" />
            <el-row :gutter="20" v-else>
              <el-col
                v-for="recipe in viewHistory"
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
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import RecipeCard from '@/components/RecipeCard.vue'
import { getFavorites, getUserRecipes, getViewHistory } from '@/api/recipe'

const router = useRouter()
const userStore = useUserStore()

const activeTab = ref('favorites')
const userInfo = ref<any>(null)
const favorites = ref<any[]>([])
const myRecipes = ref<any[]>([])
const viewHistory = ref<any[]>([])

const loadUserInfo = async () => {
  await userStore.fetchUserInfo()
  userInfo.value = userStore.userInfo
}

const loadFavorites = async () => {
  try {
    favorites.value = await getFavorites()
  } catch (error) {
    console.error('加载收藏失败:', error)
  }
}

const loadMyRecipes = async () => {
  try {
    myRecipes.value = await getUserRecipes()
  } catch (error) {
    console.error('加载菜谱失败:', error)
  }
}

const loadViewHistory = async () => {
  try {
    viewHistory.value = await getViewHistory()
  } catch (error) {
    console.error('加载历史失败:', error)
  }
}

const goToDetail = (id: string) => {
  router.push(`/recipe/${id}`)
}

onMounted(() => {
  loadUserInfo()
  loadFavorites()
  loadMyRecipes()
  loadViewHistory()
})
</script>

<style scoped lang="scss">
.profile {
  .user-card {
    margin-bottom: 30px;

    .user-info {
      display: flex;
      gap: 20px;
      margin-bottom: 24px;

      .user-details {
        flex: 1;

        h2 {
          margin: 0 0 8px 0;
          font-size: 24px;
          color: #333;
        }

        .user-email {
          margin: 0 0 12px 0;
          color: #666;
          font-size: 14px;
        }
      }
    }

    .user-stats {
      display: flex;
      gap: 40px;

      .stat-item {
        text-align: center;

        .stat-value {
          font-size: 32px;
          font-weight: bold;
          color: #ff6b6b;
          margin-bottom: 4px;
        }

        .stat-label {
          font-size: 14px;
          color: #999;
        }
      }
    }
  }

  .content-section {
    min-height: 400px;
  }
}

@media (max-width: 768px) {
  .profile {
    .user-card {
      .user-info {
        flex-direction: column;
        align-items: center;
        text-align: center;
      }

      .user-stats {
        gap: 20px;
      }
    }
  }
}
</style>
