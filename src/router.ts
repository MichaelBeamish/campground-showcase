import { nextTick } from 'vue'
import { createRouter, createWebHistory, START_LOCATION } from 'vue-router'
import { CAMPGROUND } from '../campground/details'
import { INFO_PAGES } from '../campground/pages'
import GuestHome from './pages/GuestHome.vue'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: GuestHome },
    {
      path: '/sites',
      component: () => import('./pages/GuestSites.vue'),
      meta: { title: 'Sites & Map' },
    },
    { path: '/rates', component: () => import('./pages/GuestRates.vue'), meta: { title: 'Rates' } },
    ...INFO_PAGES.map((page) => ({
      path: page.path,
      component: () => import('./pages/GuestInfo.vue'),
      props: { page },
      meta: { title: page.title },
    })),
    {
      path: '/contact',
      component: () => import('./pages/GuestContact.vue'),
      meta: { title: 'Contact' },
    },
    {
      path: '/cart',
      component: () => import('./pages/GuestCart.vue'),
      meta: { title: 'Your cart' },
    },
    {
      path: '/booked',
      component: () => import('./pages/GuestBooked.vue'),
      meta: { title: "You're booked" },
    },
    // Loaded on demand, so guests never download the host pages.
    {
      path: '/host',
      component: () => import('./pages/HostLayout.vue'),
      children: [
        { path: '', component: () => import('./pages/HostToday.vue'), meta: { title: 'Today' } },
        {
          path: 'calendar',
          component: () => import('./pages/HostCalendar.vue'),
          meta: { title: 'Calendar' },
        },
        { path: 'map', component: () => import('./pages/HostMap.vue'), meta: { title: 'Map' } },
        {
          path: 'reservations',
          component: () => import('./pages/HostReservations.vue'),
          meta: { title: 'Reservations' },
        },
        {
          path: 'guests',
          component: () => import('./pages/HostGuests.vue'),
          meta: { title: 'Guests' },
        },
      ],
    },
    { path: '/:rest(.*)*', redirect: '/' },
  ],
  // A new search on the same page keeps its place; a new page starts at the top.
  scrollBehavior: (to, from, saved) => saved ?? (to.path === from.path ? false : { top: 0 }),
})

// A browser does this by itself when a page loads; an app that swaps pages has to: name the page, and move focus to it
// so keyboard and screen reader users start at the new page instead of where the old link was.
router.afterEach((to, from) => {
  const { title } = to.meta
  document.title = title ? `${String(title)} | ${CAMPGROUND.shortName}` : CAMPGROUND.name
  if (from !== START_LOCATION && to.path !== from.path) void nextTick(focusPage)
})

export function focusPage() {
  const main = document.querySelector('main')
  main?.setAttribute('tabindex', '-1')
  main?.focus({ preventScroll: true })
}
