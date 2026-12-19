import { createRouter, createWebHistory } from 'vue-router'
import GuestHome from './pages/GuestHome.vue'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: GuestHome },
    { path: '/sites', component: () => import('./pages/GuestSites.vue') },
    { path: '/cart', component: () => import('./pages/GuestCart.vue') },
    { path: '/booked', component: () => import('./pages/GuestBooked.vue') },
    // Loaded on demand, so guests never download the host pages.
    {
      path: '/host',
      component: () => import('./pages/HostLayout.vue'),
      children: [
        { path: '', component: () => import('./pages/HostToday.vue') },
        { path: 'calendar', component: () => import('./pages/HostCalendar.vue') },
        { path: 'map', component: () => import('./pages/HostMap.vue') },
        { path: 'reservations', component: () => import('./pages/HostReservations.vue') },
        { path: 'guests', component: () => import('./pages/HostGuests.vue') },
      ],
    },
    { path: '/:rest(.*)*', redirect: '/' },
  ],
  // A new search on the same page keeps its place; a new page starts at the top.
  scrollBehavior: (to, from, saved) => saved ?? (to.path === from.path ? false : { top: 0 }),
})
