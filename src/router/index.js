import { createRouter, createWebHashHistory, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { isDemo } from '@/utils/env'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/LoginView.vue'),
    meta: { guest: true }
  },
  {
    path: '/',
    name: 'Home',
    component: () => import('@/views/MapView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/s/:token',
    name: 'Shared',
    component: () => import('@/views/MapView.vue'),
    meta: { public: true }
  }
]

const router = createRouter({
  // GitHub Pages 不支持 SPA history 回退，演示站改用 hash 路由
  history: isDemo ? createWebHashHistory(import.meta.env.BASE_URL) : createWebHistory(),
  routes
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isLoggedIn) {
    return { name: 'Login', query: { redirect: to.fullPath } }
  }
  if (to.meta.guest && auth.isLoggedIn) {
    return { name: 'Home' }
  }
  return true
})

export default router
