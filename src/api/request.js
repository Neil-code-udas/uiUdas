import axios from 'axios'

const service = axios.create({
  baseURL: 'http://localhost:8081/api',
  timeout: 10000
})

// 请求拦截
service.interceptors.request.use(config => {
  return config
})

// 响应拦截，处理后端ResultVO
service.interceptors.response.use(res => {
  const result = res.data
  if (result.code !== 0) {
    window.$message?.error(result.msg || '操作失败')
    return Promise.reject(result)
  }
  return result.data
}, err => {
  window.$message?.error('接口请求失败，请检查后端服务')
  return Promise.reject(err)
})

export default service