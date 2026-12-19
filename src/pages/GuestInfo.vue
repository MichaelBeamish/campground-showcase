<script setup lang="ts">
import type { InfoPage } from '../../campground/pages'
import SitePicture from '../components/SitePicture.vue'

defineProps<{ page: InfoPage }>()
</script>

<template>
  <main class="page py-8">
    <div class="grid items-center gap-6" :class="page.picture ? 'md:grid-cols-2' : ''">
      <div>
        <h1 class="text-4xl font-extrabold">{{ page.title }}</h1>
        <p class="mt-3 max-w-prose text-lg">{{ page.intro }}</p>
      </div>
      <SitePicture
        v-if="page.picture"
        :picture="page.picture"
        class="aspect-12/7 max-h-72 w-full overflow-hidden rounded-card max-md:hidden"
      />
    </div>
    <section v-for="group in page.groups" :key="group.title" class="mt-10">
      <h2 class="text-2xl font-bold">{{ group.title }}</h2>
      <ul
        class="mt-4 grid gap-4"
        :class="group.items.length % 3 ? 'sm:grid-cols-2' : 'md:grid-cols-3'"
      >
        <li v-for="item in group.items" :key="item.title" class="card p-4">
          <h3 class="text-lg font-bold">{{ item.title }}</h3>
          <p class="mt-1">{{ item.text }}</p>
        </li>
      </ul>
    </section>
    <RouterLink to="/sites" class="btn-accent mt-10">Find a site</RouterLink>
  </main>
</template>
