import axios from 'axios'
import Vue from 'vue'

// 创建axios实例
const service = axios.create({
  baseURL: '/api', // 后端统一接口前缀
  timeout: 10000
})

// 响应拦截器
service.interceptors.response.use(
  res => {
    const data = res.data
    if (data.code === 200) {
      return data
    } else {
      Vue.prototype.$message.error(data.msg || '操作失败')
      return Promise.reject(data)
    }
  },
  err => {
    Vue.prototype.$message.error('接口请求失败，请检查后端服务')
    return Promise.reject(err)
  }
)

export default service