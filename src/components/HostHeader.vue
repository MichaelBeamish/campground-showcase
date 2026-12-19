<script setup lang="ts">
import { CAMPGROUND } from '../../campground/details'
import { IMAGES } from '../../campground/images'
import SitePicture from './SitePicture.vue'

const LINKS = [
  { to: '/host', label: 'Today' },
  { to: '/host/calendar', label: 'Calendar' },
  { to: '/host/map', label: 'Map' },
]
</script>

<template>
  <header class="border-b border-line bg-card">
    <div class="page flex items-center justify-between gap-x-2 py-2">
      <p class="flex min-h-11 items-center gap-2.5">
        <SitePicture :picture="IMAGES.logo" class="size-9" />
        <span class="font-display text-lg font-bold max-sm:sr-only">{{
          CAMPGROUND.shortName
        }}</span>
      </p>
      <nav aria-label="Host" class="flex sm:gap-1">
        <RouterLink
          v-for="link in LINKS"
          :key="link.to"
          :to="link.to"
          class="flex min-h-11 items-center rounded-control px-3 font-medium hover:bg-page"
          exact-active-class="text-primary underline decoration-accent decoration-3 underline-offset-8"
        >
          {{ link.label }}
        </RouterLink>
      </nav>
    </div>
  </header>
</template>
