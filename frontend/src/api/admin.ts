import request from './request'
import type { User, Recipe, PaginatedResponse } from '@/types'

// 获取所有用户
export const getAllUsers = (params: { page?: number; limit?: number }) => {
  return request.get<{ users: User[]; pagination: PaginatedResponse<any>['pagination'] }>('/admin/users', { params })
}

// 删除用户
export const deleteUser = (id: string) => {
  return request.delete(`/admin/users/${id}`)
}

// 获取所有菜谱
export const getAllRecipes = (params: { page?: number; limit?: number }) => {
  return request.get<{ recipes: Recipe[]; pagination: PaginatedResponse<any>['pagination'] }>('/admin/recipes', { params })
}

// 删除菜谱
export const deleteRecipeAdmin = (id: string) => {
  return request.delete(`/admin/recipes/${id}`)
}

// 获取统计信息
export const getStats = () => {
  return request.get<{
    userCount: number
    recipeCount: number
    favoriteCount: number
    recentUsers: User[]
    categoryStats: { category: string; count: number }[]
  }>('/admin/stats')
}
