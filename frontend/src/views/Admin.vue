<template>
  <div class="admin">
    <div class="container">
      <el-row :gutter="24">
        <!-- 侧边栏 -->
        <el-col :xs="24" :md="4">
          <el-card class="sidebar">
            <h3>管理后台</h3>
            <el-menu :default-active="activeMenu" @select="handleMenuSelect">
              <el-menu-item index="overview">
                <el-icon><DataAnalysis /></el-icon>
                概览
              </el-menu-item>
              <el-menu-item index="users">
                <el-icon><User /></el-icon>
                用户管理
              </el-menu-item>
              <el-menu-item index="recipes">
                <el-icon><Menu /></el-icon>
                菜谱管理
              </el-menu-item>
            </el-menu>
          </el-card>
        </el-col>

        <!-- 主内容区 -->
        <el-col :xs="24" :md="20">
          <!-- 概览 -->
          <div v-if="activeMenu === 'overview'">
            <el-card class="stats-card">
              <h3>数据统计</h3>
              <el-row :gutter="16">
                <el-col :xs="12" :sm="6">
                  <div class="stat-box">
                    <el-icon class="stat-icon" color="#409eff"><User /></el-icon>
                    <div class="stat-content">
                      <div class="stat-value">{{ stats.userCount }}</div>
                      <div class="stat-label">用户总数</div>
                    </div>
                  </div>
                </el-col>
                <el-col :xs="12" :sm="6">
                  <div class="stat-box">
                    <el-icon class="stat-icon" color="#67c23a"><Menu /></el-icon>
                    <div class="stat-content">
                      <div class="stat-value">{{ stats.recipeCount }}</div>
                      <div class="stat-label">菜谱总数</div>
                    </div>
                  </div>
                </el-col>
                <el-col :xs="12" :sm="6">
                  <div class="stat-box">
                    <el-icon class="stat-icon" color="#e6a23c"><Star /></el-icon>
                    <div class="stat-content">
                      <div class="stat-value">{{ stats.favoriteCount }}</div>
                      <div class="stat-label">收藏总数</div>
                    </div>
                  </div>
                </el-col>
                <el-col :xs="12" :sm="6">
                  <div class="stat-box">
                    <el-icon class="stat-icon" color="#f56c6c"><TrendCharts /></el-icon>
                    <div class="stat-content">
                      <div class="stat-value">{{ stats.categoryStats?.length || 0 }}</div>
                      <div class="stat-label">分类数量</div>
                    </div>
                  </div>
                </el-col>
              </el-row>
            </el-card>

            <el-card class="categories-card">
              <h3>分类统计</h3>
              <el-table :data="stats.categoryStats || []">
                <el-table-column prop="category" label="分类" />
                <el-table-column prop="count" label="数量" />
              </el-table>
            </el-card>

            <el-card class="recent-users-card">
              <h3>最近注册用户</h3>
              <el-table :data="stats.recentUsers || []">
                <el-table-column prop="username" label="用户名" />
                <el-table-column prop="email" label="邮箱" />
                <el-table-column prop="role" label="角色">
                  <template #default="{ row }">
                    <el-tag :type="row.role === 'ADMIN' ? 'danger' : 'primary'">
                      {{ row.role === 'ADMIN' ? '管理员' : '普通用户' }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="createdAt" label="注册时间">
                  <template #default="{ row }">
                    {{ formatDate(row.createdAt) }}
                  </template>
                </el-table-column>
              </el-table>
            </el-card>
          </div>

          <!-- 用户管理 -->
          <div v-if="activeMenu === 'users'">
            <el-card>
              <h3>用户管理</h3>
              <el-table :data="users" v-loading="usersLoading">
                <el-table-column prop="username" label="用户名" />
                <el-table-column prop="email" label="邮箱" />
                <el-table-column prop="role" label="角色">
                  <template #default="{ row }">
                    <el-tag :type="row.role === 'ADMIN' ? 'danger' : 'primary'">
                      {{ row.role === 'ADMIN' ? '管理员' : '普通用户' }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column label="统计">
                  <template #default="{ row }">
                    发布: {{ row._count?.recipes || 0 }} | 收藏: {{ row._count?.favorites || 0 }}
                  </template>
                </el-table-column>
                <el-table-column prop="createdAt" label="注册时间">
                  <template #default="{ row }">
                    {{ formatDate(row.createdAt) }}
                  </template>
                </el-table-column>
                <el-table-column label="操作">
                  <template #default="{ row }">
                    <el-button
                      type="danger"
                      size="small"
                      @click="handleDeleteUser(row.id)"
                    >
                      删除
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
              <el-pagination
                v-if="userPagination.total > 0"
                v-model:current-page="userPagination.page"
                :page-size="userPagination.limit"
                :total="userPagination.total"
                layout="prev, pager, next"
                @current-change="loadUsers"
                style="margin-top: 20px; justify-content: center"
              />
            </el-card>
          </div>

          <!-- 菜谱管理 -->
          <div v-if="activeMenu === 'recipes'">
            <el-card>
              <h3>菜谱管理</h3>
              <el-table :data="recipes" v-loading="recipesLoading">
                <el-table-column prop="title" label="菜谱标题" />
                <el-table-column prop="category" label="分类" />
                <el-table-column prop="difficulty" label="难度" />
                <el-table-column prop="likes" label="点赞数" />
                <el-table-column label="作者">
                  <template #default="{ row }">
                    {{ row.user?.username || '未知' }}
                  </template>
                </el-table-column>
                <el-table-column prop="createdAt" label="创建时间">
                  <template #default="{ row }">
                    {{ formatDate(row.createdAt) }}
                  </template>
                </el-table-column>
                <el-table-column label="操作">
                  <template #default="{ row }">
                    <el-button
                      type="danger"
                      size="small"
                      @click="handleDeleteRecipe(row.id)"
                    >
                      删除
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
              <el-pagination
                v-if="recipePagination.total > 0"
                v-model:current-page="recipePagination.page"
                :page-size="recipePagination.limit"
                :total="recipePagination.total"
                layout="prev, pager, next"
                @current-change="loadRecipes"
                style="margin-top: 20px; justify-content: center"
              />
            </el-card>
          </div>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getStats, getAllUsers, deleteUser, getAllRecipes, deleteRecipeAdmin } from '@/api/admin'

const activeMenu = ref('overview')

const stats = ref<any>({})

const users = ref<any[]>([])
const usersLoading = ref(false)
const userPagination = reactive({
  page: 1,
  limit: 20,
  total: 0
})

const recipes = ref<any[]>([])
const recipesLoading = ref(false)
const recipePagination = reactive({
  page: 1,
  limit: 20,
  total: 0
})

const handleMenuSelect = (index: string) => {
  activeMenu.value = index
  if (index === 'users') {
    loadUsers()
  } else if (index === 'recipes') {
    loadRecipes()
  }
}

const loadStats = async () => {
  try {
    stats.value = await getStats()
  } catch (error) {
    console.error('加载统计信息失败:', error)
  }
}

const loadUsers = async (page: number = 1) => {
  try {
    usersLoading.value = true
    const data = await getAllUsers({ page, limit: userPagination.limit })
    users.value = data.users
    userPagination.page = page
    userPagination.total = data.pagination.total
  } catch (error) {
    console.error('加载用户列表失败:', error)
  } finally {
    usersLoading.value = false
  }
}

const handleDeleteUser = async (id: string) => {
  try {
    await ElMessageBox.confirm('确定要删除该用户吗?', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    await deleteUser(id)
    ElMessage.success('删除成功')
    loadUsers(userPagination.page)
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除用户失败:', error)
    }
  }
}

const loadRecipes = async (page: number = 1) => {
  try {
    recipesLoading.value = true
    const data = await getAllRecipes({ page, limit: recipePagination.limit })
    recipes.value = data.recipes
    recipePagination.page = page
    recipePagination.total = data.pagination.total
  } catch (error) {
    console.error('加载菜谱列表失败:', error)
  } finally {
    recipesLoading.value = false
  }
}

const handleDeleteRecipe = async (id: string) => {
  try {
    await ElMessageBox.confirm('确定要删除该菜谱吗?', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    await deleteRecipeAdmin(id)
    ElMessage.success('删除成功')
    loadRecipes(recipePagination.page)
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除菜谱失败:', error)
    }
  }
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

onMounted(() => {
  loadStats()
})
</script>

<style scoped lang="scss">
.admin {
  .sidebar {
    h3 {
      margin: 0 0 20px 0;
      text-align: center;
      color: #333;
    }

    :deep(.el-menu) {
      border: none;
    }
  }

  .stats-card,
  .categories-card,
  .recent-users-card {
    margin-bottom: 24px;

    h3 {
      margin: 0 0 20px 0;
      font-size: 18px;
      color: #333;
    }
  }

  .stat-box {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 20px;
    background: #f5f7fa;
    border-radius: 8px;

    .stat-icon {
      font-size: 32px;
    }

    .stat-content {
      .stat-value {
        font-size: 28px;
        font-weight: bold;
        color: #333;
      }

      .stat-label {
        font-size: 14px;
        color: #999;
        margin-top: 4px;
      }
    }
  }
}

@media (max-width: 768px) {
  .admin {
    :deep(.el-col-md-4),
    :deep(.el-col-md-20) {
      width: 100%;
      flex: 0 0 100%;
    }

    .sidebar {
      margin-bottom: 20px;
    }
  }
}
</style>
