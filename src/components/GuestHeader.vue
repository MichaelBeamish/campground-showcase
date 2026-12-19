<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'
import { useRouter } from 'vue-router'
import { CAMPGROUND } from '../../campground/details'
import { IMAGES } from '../../campground/images'
import { INFO_PAGES } from '../../campground/pages'
import { cart } from '../cart'
import SitePicture from './SitePicture.vue'

const LINKS = [
  { path: '/', title: 'Home' },
  { path: '/sites', title: 'Sites & Map' },
  { path: '/rates', title: 'Rates' },
  ...INFO_PAGES,
  { path: '/contact', title: 'Contact' },
]

// On phones and tablets the links fold into a menu. The map and the cart stay in reach.
const open = ref(false)
useRouter().afterEach(() => {
  open.value = false
})
const toggle = useTemplateRef('toggle')
function close() {
  if (!open.value) return
  open.value = false
  toggle.value?.focus()
}
</script>

<template>
  <header class="border-b border-line bg-card" @keydown.esc="close">
    <div class="page flex flex-wrap items-center justify-between gap-x-2 py-2">
      <RouterLink to="/" class="flex min-h-11 items-center gap-2.5">
        <SitePicture :picture="IMAGES.logo" class="size-9" />
        <span class="font-display text-lg font-bold max-[22rem]:sr-only">{{
          CAMPGROUND.shortName
        }}</span>
      </RouterLink>
      <nav aria-label="Main" class="flex items-center max-lg:contents">
        <button
          ref="toggle"
          type="button"
          class="order-2 flex min-h-11 items-center rounded-control px-2 font-medium hover:bg-page lg:hidden"
          :aria-expanded="open"
          aria-controls="guest-menu"
          @click="open = !open"
        >
          {{ open ? 'Close' : 'Menu' }}
        </button>
        <ul
          id="guest-menu"
          class="max-lg:order-3 max-lg:w-full max-lg:border-t max-lg:border-line max-lg:py-2 lg:flex"
          :class="open ? '' : 'max-lg:hidden'"
        >
          <li v-for="link in LINKS" :key="link.path">
            <RouterLink :to="link.path" class="menu-link" exact-active-class="menu-link-current">{{
              link.title
            }}</RouterLink>
          </li>
        </ul>
        <RouterLink
          to="/cart"
          class="menu-link order-1 max-lg:ml-auto"
          exact-active-class="menu-link-current"
        >
          <span>
            Cart
            <!-- inline-grid keeps the link's underline off the count. -->
            <span
              v-if="cart.length"
              class="ml-1 inline-grid size-6 place-items-center rounded-full bg-accent text-sm font-bold text-on-accent"
              >{{ cart.length }}</span
            >
          </span>
        </RouterLink>
      </nav>
    </div>
  </header>
</template>
