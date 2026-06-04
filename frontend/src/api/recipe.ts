import request from './request'
import type { Recipe, PaginatedResponse } from '@/types'

// 获取菜谱列表
export const getRecipes = (params: {
  page?: number
  limit?: number
  category?: string
  difficulty?: string
  search?: string
}) => {
  return request.get<{
    recipes: Recipe[]
    pagination: PaginatedResponse<any>['pagination']
  }>('/recipes', { params })
}

// 获取菜谱详情
export const getRecipeDetail = (id: string) => {
  return request.get<Recipe>(`/recipes/${id}`)
}

// 创建菜谱
export const createRecipe = (data: FormData) => {
  return request.post<Recipe>('/recipes', data, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

// 更新菜谱
export const updateRecipe = (id: string, data: FormData) => {
  return request.put<Recipe>(`/recipes/${id}`, data, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

// 删除菜谱
export const deleteRecipe = (id: string) => {
  return request.delete(`/recipes/${id}`)
}

// 点赞/取消点赞
export const toggleLike = (id: string) => {
  return request.post<{ liked: boolean; likes: number }>(`/recipes/${id}/like`)
}

// 获取热门菜谱
export const getTrendingRecipes = () => {
  return request.get<Recipe[]>('/recipes/trending/list')
}

// 获取收藏列表
export const getFavorites = () => {
  return request.get<Recipe[]>('/users/favorites')
}

// 获取用户菜谱
export const getUserRecipes = () => {
  return request.get<Recipe[]>('/users/recipes')
}

// 获取浏览历史
export const getViewHistory = () => {
  return request.get<Recipe[]>('/users/history')
}

// 获取推荐菜谱
export const getRecommendations = () => {
  return request.get<Recipe[]>('/users/recommendations')
}
