<script setup lang="ts">
import { CAMPGROUND } from '../../campground/details'
</script>

<template>
  <main class="mx-auto max-w-3xl px-6 py-24 text-center">
    <h1 class="text-4xl font-bold sm:text-5xl">Today</h1>
    <p class="mt-4 text-lg">Arrivals and departures at {{ CAMPGROUND.name }} will show here.</p>
  </main>
</template>
