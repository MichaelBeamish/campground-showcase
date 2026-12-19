<script setup lang="ts">
import { computed } from 'vue'
import { formatDay, nightsBetween } from '../../shared/dates'
import type { Site } from '../../shared/sites'
import type { SiteStatus } from './SiteMap.vue'

const props = defineProps<{
  site: Site
  arrive: string
  depart: string
  status: SiteStatus
  /** Whether the calendar would help: the site suits the guest, just not on these dates. */
  otherDates: boolean
  /** Already in the guest's cart for some of these nights. */
  inCart: boolean
}>()
defineEmits<{ close: []; calendar: []; add: [] }>()

const nights = computed(() => nightsBetween(props.arrive, props.depart))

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
    <div
      v-if="status.look !== 'open'"
      class="mt-3 flex flex-wrap items-center justify-between gap-x-4 rounded-control border-2 px-3 py-2"
      :class="status.look === 'taken' ? 'border-map-taken-edge bg-notice' : 'border-line bg-page'"
    >
      <p class="font-bold">{{ status.label }}</p>
      <button
        v-if="otherDates"
        type="button"
        class="min-h-8 text-sm font-semibold underline underline-offset-4"
        @click="$emit('calendar')"
      >
        See available dates
      </button>
    </div>
    <p v-if="status.look !== 'open'" class="mt-2 text-ink-soft">${{ site.rate }} a night</p>
    <template v-else>
      <p class="mt-2">
        <strong class="text-lg">${{ site.rate * nights }}</strong>
        for {{ nights }} {{ nights === 1 ? 'night' : 'nights' }}
        <span class="text-ink-soft">(${{ site.rate }} a night)</span>
      </p>
      <p class="text-sm">{{ formatDay(arrive) }} to {{ formatDay(depart) }}</p>
    </template>
    <dl class="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
      <div v-for="fact in facts" :key="fact.label">
        <dt class="text-ink-soft">{{ fact.label }}</dt>
        <dd class="font-semibold first-letter:uppercase">{{ fact.value }}</dd>
      </div>
    </dl>
    <template v-if="status.look === 'open'">
      <RouterLink v-if="inCart" to="/cart" class="btn-primary mt-4 w-full"
        >In your cart. Check out</RouterLink
      >
      <button v-else type="button" class="btn-accent mt-4 w-full" @click="$emit('add')">
        Add to cart
      </button>
    </template>
  </section>
</template>
