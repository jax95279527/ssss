<template>
  <div class="search">
    <div class="container">
      <!-- 搜索栏 -->
      <div class="search-bar">
        <el-input
          v-model="searchQuery"
          placeholder="搜索菜谱标题、食材、分类..."
          size="large"
          @keyup.enter="handleSearch"
        >
          <template #append>
            <el-button :icon="Search" @click="handleSearch">搜索</el-button>
          </template>
        </el-input>
      </div>

      <!-- 筛选条件 -->
      <div class="filters">
        <el-select
          v-model="filters.category"
          placeholder="选择分类"
          clearable
          @change="handleFilterChange"
          style="width: 150px"
        >
          <el-option label="全部" value="all"></el-option>
          <el-option label="家常菜" value="家常菜"></el-option>
          <el-option label="川菜" value="川菜"></el-option>
          <el-option label="海鲜" value="海鲜"></el-option>
          <el-option label="素菜" value="素菜"></el-option>
        </el-select>

        <el-select
          v-model="filters.difficulty"
          placeholder="选择难度"
          clearable
          @change="handleFilterChange"
          style="width: 150px"
        >
          <el-option label="全部" value="all"></el-option>
          <el-option label="简单" value="简单"></el-option>
          <el-option label="中等" value="中等"></el-option>
          <el-option label="困难" value="困难"></el-option>
        </el-select>
      </div>

      <!-- 搜索结果 -->
      <div class="results">
        <div class="results-header">
          <span>找到 {{ totalCount }} 个菜谱</span>
          <el-select v-model="pageSize" @change="handlePageChange(1)">
            <el-option :value="12" label="12个/页"></el-option>
            <el-option :value="24" label="24个/页"></el-option>
            <el-option :value="48" label="48个/页"></el-option>
          </el-select>
        </div>

        <el-empty v-if="recipes.length === 0 && !loading" description="暂无搜索结果" />

        <el-row :gutter="20" v-else>
          <el-col
            v-for="recipe in recipes"
            :key="recipe.id"
            :xs="12"
            :sm="8"
            :md="6"
            :lg="4"
          >
            <RecipeCard :recipe="recipe" @click="goToDetail(recipe.id)" />
          </el-col>
        </el-row>

        <!-- 分页 -->
        <div class="pagination" v-if="totalPages > 1">
          <el-pagination
            v-model:current-page="currentPage"
            :page-size="pageSize"
            :total="totalCount"
            layout="prev, pager, next"
            @current-change="handlePageChange"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import RecipeCard from '@/components/RecipeCard.vue'
import { getRecipes } from '@/api/recipe'

const router = useRouter()
const route = useRoute()

const searchQuery = ref('')
const recipes = ref<any[]>([])
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(12)
const totalCount = ref(0)
const totalPages = ref(0)

const filters = reactive({
  category: 'all',
  difficulty: 'all'
})

const handleSearch = async () => {
  currentPage.value = 1
  await loadRecipes()
}

const handleFilterChange = () => {
  currentPage.value = 1
  loadRecipes()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  loadRecipes()
}

const loadRecipes = async () => {
  try {
    loading.value = true
    const data = await getRecipes({
      page: currentPage.value,
      limit: pageSize.value,
      category: filters.category !== 'all' ? filters.category : undefined,
      difficulty: filters.difficulty !== 'all' ? filters.difficulty : undefined,
      search: searchQuery.value || undefined
    })

    recipes.value = data.recipes
    totalCount.value = data.pagination.total
    totalPages.value = data.pagination.pages
  } catch (error) {
    console.error('搜索失败:', error)
  } finally {
    loading.value = false
  }
}

const goToDetail = (id: string) => {
  router.push(`/recipe/${id}`)
}

onMounted(() => {
  // 从路由参数获取搜索关键词
  if (route.query.q) {
    searchQuery.value = route.query.q as string
  }
  loadRecipes()
})
</script>

<style scoped lang="scss">
.search {
  .search-bar {
    margin-bottom: 24px;

    :deep(.el-input__wrapper) {
      border-radius: 8px;
    }

    :deep(.el-input-group__append) {
      background: #ff6b6b;
      color: white;
      border-color: #ff6b6b;
    }
  }

  .filters {
    display: flex;
    gap: 12px;
    margin-bottom: 24px;
  }

  .results {
    .results-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      color: #666;
      font-size: 14px;
    }

    .pagination {
      display: flex;
      justify-content: center;
      margin-top: 30px;
    }
  }
}

@media (max-width: 768px) {
  .search {
    .filters {
      flex-direction: column;
      gap: 12px;
    }

    .filters .el-select {
      width: 100%;
    }
  }
}
</style>
