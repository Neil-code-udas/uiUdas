import Vue from 'vue'
import VueRouter from 'vue-router'
import HomeView from '../views/HomeView.vue'
import CrudTable from '@/views/CrudTable/index'
// 导入台账页面组件
import AccountLedger from '@/views/AccountLedger.vue'

Vue.use(VueRouter)

const routes = [
  // 根路径直接重定向到台账页面
  {
    path: '/',
    redirect: '/accountLedger'
  },
  {
    path: '/home',
    name: 'home',
    component: HomeView
  },
  // CRUD表格页面
  {
    path: '/crudTable',
    name: 'CrudTable',
    component: CrudTable
  },
  // 俱乐部收支台账页面（修正绑定组件）
  {
    path: '/accountLedger',
    name: 'AccountLedger',
    component: AccountLedger
  }
]

const router = new VueRouter({
  mode: 'hash',
  base: process.env.BASE_URL,
  routes
})

export default router