import Vue from 'vue'
import App from './App.vue'
import router from './router'
import store from './store'

// 引入 ElementUI 组件库
import ElementUI from 'element-ui';
import 'element-ui/lib/theme-chalk/index.css';
// 引入 Axios 用于请求后端接口
import axios from 'axios'

// 配置 Axios：设置后端接口的统一前缀（后续改成你自己的后端地址）
axios.defaults.baseURL = 'http://localhost:8081';
// 把 Axios 挂载到 Vue 原型上，所有组件都可以直接用 this.$axios 调用
Vue.prototype.$axios = axios;

// 注册 ElementUI 组件库
Vue.use(ElementUI);

Vue.config.productionTip = false

new Vue({
  router,
  store,
  render: h => h(App)
}).$mount('#app')