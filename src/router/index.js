import Vue from 'vue'
import VueRouter from 'vue-router'
import HomeView from '../views/HomeView.vue'
import CrudTable from '@/views/CrudTable/index'

Vue.use(VueRouter)

const routes = [
  // 根路径重定向到 /crud
  {
    path: '/',
    redirect: '/crud'
  },
  {
    path: '/home',
    name: 'home',
    component: HomeView
  },
  {
    path: '/crud',
    name: 'CrudTable',
    component: CrudTable
  }
]

const router = new VueRouter({
  // 改为 hash 模式，避免上线 404 问题
  mode: 'hash',
  base: process.env.BASE_URL,
  routes
})

export default router