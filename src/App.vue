<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import GuestFooter from './components/GuestFooter.vue'
import GuestHeader from './components/GuestHeader.vue'
import { focusPage } from './router'

const route = useRoute()
const isHost = computed(() => route.path.startsWith('/host'))

const VIEWS = [
  { to: '/', label: 'What your guests see', host: false },
  { to: '/host', label: 'What you see', host: true },
]
</script>

<template>
  <div class="flex min-h-dvh flex-col">
    <button
      type="button"
      class="btn-accent fixed top-2 left-2 z-50 not-focus:sr-only"
      @click="focusPage"
    >
      Skip to content
    </button>
    <nav aria-label="Demo view" class="flex justify-center gap-2 bg-primary-strong p-2">
      <RouterLink
        v-for="view in VIEWS"
        :key="view.to"
        :to="view.to"
        :aria-current="view.host === isHost ? 'true' : undefined"
        class="flex min-h-11 items-center rounded-full px-4 text-sm font-semibold"
        :class="
          view.host === isHost ? 'bg-accent text-on-accent' : 'text-on-primary hover:bg-primary'
        "
      >
        {{ view.label }}
      </RouterLink>
    </nav>
    <GuestHeader v-if="!isHost" />
    <RouterView class="grow" />
    <GuestFooter v-if="!isHost" />
  </div>
</template>
