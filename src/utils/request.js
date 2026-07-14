import axios from 'axios'

// const service = axios.create({
//   baseURL: 'http://localhost:8081/api',
//   timeout: 10000
// })

const service = axios.create({
  baseURL: '/api',
  timeout: 10000
})
// 请求拦截
service.interceptors.request.use(config => {
  return config
})

service.interceptors.response.use(
  res => {
    const result = res.data
    // 先打印原始返回，看code真实值
    console.log('【拦截器原始返回】', result, 'code类型：', typeof result.code)
    // 统一转为数字对比，兼容字符串"0"
    const codeVal = Number(result.code)
    if (codeVal !== 0) {
      window.$message.error(result.message || '操作失败')
      console.log('【拦截器判定失败，执行reject】', result)
      return Promise.reject(result)
    }
    console.log('【拦截器正常返回分页数据】', result.data)
    return result.data
  },
  err => {
    window.$message.error('接口请求失败，请检查后端服务')
    console.log('【网络层面异常】', err)
    return Promise.reject(err)
  }
)

export default service
