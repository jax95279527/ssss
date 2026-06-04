<template>
  <div class="recipe-card card" @click="handleClick">
    <div class="recipe-image">
      <el-image
        v-if="recipe.image"
        :src="getImageUrl(recipe.image)"
        fit="cover"
        lazy
      >
        <template #placeholder>
          <div class="image-placeholder">
            <el-icon><Loading /></el-icon>
          </div>
        </template>
        <template #error>
          <div class="image-placeholder">
            <el-icon><Picture /></el-icon>
          </div>
        </template>
      </el-image>
      <div v-else class="image-placeholder">
        <el-icon><Picture /></el-icon>
      </div>
      <div class="recipe-category">{{ recipe.category }}</div>
    </div>
    <div class="recipe-info">
      <h3 class="recipe-title">{{ recipe.title }}</h3>
      <div class="recipe-meta">
        <span class="meta-item">
          <el-icon><Clock /></el-icon>
          {{ recipe.time }} 分钟
        </span>
        <span class="meta-item" :class="`difficulty-${recipe.difficulty}`">
          <el-icon><Star /></el-icon>
          {{ recipe.difficulty }}
        </span>
      </div>
      <div class="recipe-stats">
        <span class="stat-item">
          <el-icon><Heart /></el-icon>
          {{ recipe.favoriteCount || recipe.likes }}
        </span>
        <span class="stat-item">
          <el-icon><User /></el-icon>
          {{ recipe.user?.username || '未知' }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, defineEmits } from 'vue'
import type { Recipe } from '@/types'

defineProps<{
  recipe: Recipe
}>()

const emit = defineEmits(['click'])

const getImageUrl = (path: string) => {
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path
  }
  return path
}

const handleClick = () => {
  emit('click')
}
</script>

<style scoped lang="scss">
.recipe-card {
  transition: transform 0.2s, box-shadow 0.2s;
  margin-bottom: 20px;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  }

  .recipe-image {
    position: relative;
    width: 100%;
    height: 160px;
    overflow: hidden;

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
      font-size: 32px;
    }

    .recipe-category {
      position: absolute;
      top: 8px;
      right: 8px;
      background: rgba(0, 0, 0, 0.6);
      color: white;
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 12px;
      backdrop-filter: blur(4px);
    }
  }

  .recipe-info {
    padding: 12px;

    .recipe-title {
      margin: 0 0 8px 0;
      font-size: 16px;
      font-weight: 500;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .recipe-meta {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 8px;
      font-size: 12px;
      color: #666;

      .meta-item {
        display: flex;
        align-items: center;
        gap: 4px;

        &.difficulty-简单 {
          color: #67c23a;
        }

        &.difficulty-中等 {
          color: #e6a23c;
        }

        &.difficulty-困难 {
          color: #f56c6c;
        }
      }
    }

    .recipe-stats {
      display: flex;
      justify-content: space-between;
      font-size: 12px;
      color: #999;

      .stat-item {
        display: flex;
        align-items: center;
        gap: 4px;
      }
    }
  }
}
</style>
