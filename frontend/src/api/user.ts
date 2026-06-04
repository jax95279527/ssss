import request from './request'
import type { User, LoginResponse } from '@/types'

// 登录
export const login = (username: string, password: string) => {
  return request.post<LoginResponse>('/auth/login', { username, password })
}

// 注册
export const register = (username: string, email: string, password: string) => {
  return request.post<LoginResponse>('/auth/register', { username, email, password })
}

// 获取当前用户信息
export const getCurrentUser = () => {
  return request.get<User>('/users/me')
}
