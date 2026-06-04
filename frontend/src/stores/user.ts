import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { login, register, getCurrentUser } from '@/api/user'
import type { User } from '@/types'

export const useUserStore = defineStore('user', () => {
  const token = ref<string | null>(localStorage.getItem('token'))
  const userInfo = ref<User | null>(null)

  const isLoggedIn = computed(() => !!token.value)
  const isAdmin = computed(() => userInfo.value?.role === 'ADMIN')

  // 登录
  const loginAction = async (username: string, password: string) => {
    try {
      const res = await login(username, password)
      token.value = res.token
      userInfo.value = res.user
      localStorage.setItem('token', res.token)
      localStorage.setItem('userRole', res.user.role)
      return true
    } catch (error) {
      console.error('登录失败:', error)
      return false
    }
  }

  // 注册
  const registerAction = async (username: string, email: string, password: string) => {
    try {
      const res = await register(username, email, password)
      token.value = res.token
      userInfo.value = res.user
      localStorage.setItem('token', res.token)
      localStorage.setItem('userRole', res.user.role)
      return true
    } catch (error) {
      console.error('注册失败:', error)
      return false
    }
  }

  // 获取当前用户信息
  const fetchUserInfo = async () => {
    if (!token.value) return

    try {
      const res = await getCurrentUser()
      userInfo.value = res
    } catch (error) {
      console.error('获取用户信息失败:', error)
      logout()
    }
  }

  // 登出
  const logout = () => {
    token.value = null
    userInfo.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('userRole')
  }

  return {
    token,
    userInfo,
    isLoggedIn,
    isAdmin,
    loginAction,
    registerAction,
    fetchUserInfo,
    logout
  }
})
