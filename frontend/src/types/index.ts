// 用户类型
export interface User {
  id: string
  username: string
  email: string
  role: 'USER' | 'ADMIN'
  createdAt: string
  _count?: {
    recipes: number
    favorites: number
    viewHistory: number
  }
}

// 菜谱类型
export interface Recipe {
  id: string
  title: string
  ingredients: string
  steps: string
  image: string | null
  time: number
  difficulty: '简单' | '中等' | '困难'
  category: string
  likes: number
  userId: string
  createdAt: string
  updatedAt: string
  user?: {
    id: string
    username: string
  }
  favoriteCount?: number
}

// 收藏类型
export interface Favorite {
  id: string
  userId: string
  recipeId: string
  createdAt: string
}

// 分页响应
export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
}

// 登录响应
export interface LoginResponse {
  user: User
  token: string
}
