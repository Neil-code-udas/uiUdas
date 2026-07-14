import Vue from 'vue'
import VueRouter from 'vue-router'

Vue.use(VueRouter)

const routes = [
  {
      path: '/cynBasic',
      name: 'cynBasic11',
      component: () => import('@/views/cynVue/cynBasic.vue')
    },
   {
    path: '/material',
    name: 'Material',
    component: () => import('@/views/Material/Material.vue')
  },
    {
    path: '/teacher',
    name: 'Teacher',
    component: () => import('@/views/Teacher/Teacher.vue')
  },
  {
    path: '/pairCreate',
    name: 'PairCreate',
    component: () => import('@/views/Teacher/PairCreate.vue')
  },
  {
    path: '/pairList',
    name: 'PairList',
    component: () => import('@/views/Teacher/PairList.vue')
  },
  {
    path: '/pairWorkbench',
    name: 'PairWorkbench',
    component: () => import('@/views/Teacher/PairWorkbench.vue')
  }
]

const router = new VueRouter({
  mode: 'hash',
  routes
})

export default router