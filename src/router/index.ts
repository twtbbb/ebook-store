import { createRouter, createWebHistory } from 'vue-router'
import routes from './routes'
import { useUserStore } from '../stores/user'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

// 全局前置守卫：读取路由 meta.requiresAuth，未登录跳转登录页并记录来源
router.beforeEach((to, _from, next) => {
  const userStore = useUserStore()

  if (to.meta.requiresAuth && !userStore.isLoggedIn) {
    next({ path: '/login', query: { redirect: to.fullPath } })
  } else if ((to.path === '/login' || to.path === '/register') && userStore.isLoggedIn) {
    next('/user')
  } else {
    next()
  }
})

// 全局后置守卫：页面切换后自动滚动到顶部
router.afterEach(() => {
  window.scrollTo(0, 0)
})

export default router
