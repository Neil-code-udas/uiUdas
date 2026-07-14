const { defineConfig } = require('@vue/cli-service')
module.exports = defineConfig({
  transpileDependencies: true,
  devServer: {
    proxy: {
      '/api': {
        target: 'http://localhost:8081', // 后端服务端口
        changeOrigin: true, // 开启跨域模拟
        pathRewrite: {
          '^/api': '/' // 请求路径不变
        }
      }
    }
    
  }
})