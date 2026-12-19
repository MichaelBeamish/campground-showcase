<script setup lang="ts">
import { CAMPGROUND } from '../../campground/details'
import { IMAGES } from '../../campground/images'
import SitePicture from './SitePicture.vue'

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/sites', label: 'Sites & Map' },
]
</script>

<template>
  <header class="border-b border-line bg-card">
    <div class="page flex flex-wrap items-center justify-between gap-x-3 py-2">
      <RouterLink to="/" class="flex min-h-11 items-center gap-2.5">
        <SitePicture :picture="IMAGES.logo" class="size-9" />
        <span class="font-display text-lg font-bold">{{ CAMPGROUND.shortName }}</span>
      </RouterLink>
      <nav aria-label="Main" class="flex gap-1">
        <RouterLink
          v-for="link in LINKS"
          :key="link.to"
          :to="link.to"
          class="flex min-h-11 items-center rounded-control px-2 font-medium sm:px-3 hover:bg-page"
          exact-active-class="text-primary underline decoration-accent decoration-3 underline-offset-8"
        >
          {{ link.label }}
        </RouterLink>
      </nav>
    </div>
  </header>
</template>
