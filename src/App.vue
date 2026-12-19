<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const isHost = computed(() => route.path.startsWith('/host'))

const VIEWS = [
  { to: '/', label: 'What your guests see', host: false },
  { to: '/host', label: 'What you see', host: true },
]
</script>

<template>
  <div class="min-h-dvh bg-cream text-forest">
    <nav aria-label="Demo view" class="flex justify-center gap-2 bg-forest p-2">
      <RouterLink
        v-for="view in VIEWS"
        :key="view.to"
        :to="view.to"
        :aria-current="view.host === isHost ? 'true' : undefined"
        class="rounded-full px-4 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream"
        :class="view.host === isHost ? 'bg-cream text-forest' : 'text-cream hover:bg-white/10'"
      >
        {{ view.label }}
      </RouterLink>
    </nav>
    <RouterView />
  </div>
</template>
