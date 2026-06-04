import axios from 'axios'
import { ElMessage } from 'element-plus'
import router from '@/router'

const request = axios.create({
  baseURL: '/api',
  timeout: 10000
})

// 请求拦截器
request.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
request.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    const message = error.response?.data?.message || '请求失败'

    if (error.response?.status === 401) {
      ElMessage.error('登录已过期,请重新登录')
      localStorage.removeItem('token')
      localStorage.removeItem('userRole')
      router.push('/login')
    } else {
      ElMessage.error(message)
    }

    return Promise.reject(error)
  }
)

export default request
