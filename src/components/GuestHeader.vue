<script setup lang="ts">
import { CAMPGROUND } from '../../campground/details'
import { IMAGES } from '../../campground/images'
import { cart } from '../cart'
import SitePicture from './SitePicture.vue'

const LINKS = [
  // On a phone the logo is the way home, which leaves room for the cart.
  { to: '/', label: 'Home', class: 'max-sm:hidden' },
  { to: '/sites', label: 'Sites & Map', short: 'Sites', class: '' },
  { to: '/cart', label: 'Cart', class: '' },
]
</script>

<template>
  <header class="border-b border-line bg-card">
    <div class="page flex flex-wrap items-center justify-between gap-x-2 py-2">
      <RouterLink to="/" class="flex min-h-11 items-center gap-2.5">
        <SitePicture :picture="IMAGES.logo" class="size-9" />
        <span class="font-display text-lg font-bold">{{ CAMPGROUND.shortName }}</span>
      </RouterLink>
      <nav aria-label="Main" class="flex sm:gap-1">
        <RouterLink
          v-for="link in LINKS"
          :key="link.to"
          :to="link.to"
          class="flex min-h-11 items-center rounded-control px-2 font-medium sm:px-3 hover:bg-page"
          :class="link.class"
          exact-active-class="text-primary underline decoration-accent decoration-3 underline-offset-8"
        >
          <span>
            <template v-if="link.short">
              <span class="sm:hidden">{{ link.short }}</span>
              <span class="max-sm:hidden">{{ link.label }}</span>
            </template>
            <template v-else>{{ link.label }}</template>
            <!-- inline-grid keeps the link's underline off the count. -->
            <span
              v-if="link.to === '/cart' && cart.length"
              class="ml-1 inline-grid size-6 place-items-center rounded-full bg-accent text-sm font-bold text-on-accent"
              >{{ cart.length }}</span
            >
          </span>
        </RouterLink>
      </nav>
    </div>
  </header>
</template>
