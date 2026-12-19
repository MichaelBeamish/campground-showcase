<script setup lang="ts">
import { CAMPGROUND } from '../../campground/details'
</script>

<template>
  <footer class="bg-primary-strong py-10 text-on-primary">
    <div class="page flex flex-col justify-between gap-6 sm:flex-row">
      <div>
        <p class="font-display text-lg font-bold">{{ CAMPGROUND.name }}</p>
        <p class="mt-1">{{ CAMPGROUND.address }}</p>
        <p>{{ CAMPGROUND.phone }} · {{ CAMPGROUND.email }}</p>
      </div>
      <p class="max-w-xs text-sm sm:text-right">
        This is a demo. The campground is made up, and no booking or payment is real.
      </p>
    </div>
  </footer>
</template>
