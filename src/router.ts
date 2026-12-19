import { createRouter, createWebHistory } from 'vue-router'
import GuestHome from './pages/GuestHome.vue'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: GuestHome },
    // Loaded on demand, so guests never download the host pages.
    { path: '/host', component: () => import('./pages/HostToday.vue') },
    { path: '/:rest(.*)*', redirect: '/' },
  ],
  scrollBehavior: (_to, _from, saved) => saved ?? { top: 0 },
})
