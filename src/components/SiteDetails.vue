<script setup lang="ts">
import { computed } from 'vue'
import type { Site } from '../../shared/sites'

const props = defineProps<{ site: Site; fits: boolean }>()
defineEmits<{ close: [] }>()

const facts = computed(() => {
  const { site } = props
  return [
    { label: 'Hookups', value: site.hookups.join(', ') || 'None' },
    { label: 'Parking', value: site.access },
    { label: 'Surface', value: site.surface },
    { label: 'Longest camper', value: site.maxLength && `${site.maxLength} feet` },
  ].filter((fact) => fact.value)
})
</script>

<template>
  <section class="card border-2 border-accent p-4" :aria-label="`Site ${site.id}`">
    <div class="flex items-start justify-between gap-3">
      <div>
        <h2 class="text-xl font-bold">Site {{ site.id }}</h2>
        <p class="text-ink-soft">{{ site.areaName }} · {{ site.kindLabel }}</p>
      </div>
      <button type="button" class="btn-quiet px-3!" @click="$emit('close')">Close</button>
    </div>
    <p class="mt-2">
      <strong class="text-lg">${{ site.rate }}</strong> a night
    </p>
    <dl class="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
      <div v-for="fact in facts" :key="fact.label">
        <dt class="text-ink-soft">{{ fact.label }}</dt>
        <dd class="font-semibold first-letter:uppercase">{{ fact.value }}</dd>
      </div>
    </dl>
    <p v-if="!fits" class="mt-3 rounded-control bg-page p-3 text-sm font-semibold">
      Your camper won't fit on this site.
    </p>
  </section>
</template>
