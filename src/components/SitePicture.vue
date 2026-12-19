<script setup lang="ts">
import type { Picture } from '../../shared/picture'

defineProps<{ picture: Picture }>()
</script>

<template>
  <!-- Safe: drawings are our own files from campground/art/, never visitor input. -->
  <!-- eslint-disable vue/no-v-html -->
  <div
    v-if="'svg' in picture"
    class="overflow-hidden *:block *:size-full"
    :role="picture.alt ? 'img' : undefined"
    :aria-label="picture.alt || undefined"
    :aria-hidden="picture.alt ? undefined : true"
    v-html="picture.svg"
  />
  <!-- eslint-enable vue/no-v-html -->
  <div v-else class="overflow-hidden">
    <img :src="picture.src" :alt="picture.alt" class="size-full object-cover" />
  </div>
</template>
