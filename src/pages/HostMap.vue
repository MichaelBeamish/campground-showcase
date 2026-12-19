<script setup lang="ts">
import { computed, ref } from 'vue'
import { SITES } from '../../campground/areas'
import { formatDay } from '../../shared/dates'
import type { Site } from '../../shared/sites'
import ReservationDetails from '../components/ReservationDetails.vue'
import SiteMap, { type Look, type SiteStatus } from '../components/SiteMap.vue'
import { siteDay, type SiteDay } from '../hostDay'
import { reservations, today } from '../reservations'

const LOOKS: Record<SiteDay['look'], Look> = {
  open: { label: 'Available', pad: 'border-line bg-card', text: 'text-ink' },
  arriving: { label: 'Arriving', pad: 'border-on-primary bg-coming', text: 'text-on-primary' },
  staying: { label: 'Staying', pad: 'border-on-primary bg-primary', text: 'text-on-primary' },
  leaving: { label: 'Leaving', pad: 'border-on-primary bg-going', text: 'text-on-primary' },
  overdue: {
    label: 'Overdue',
    pad: 'border-map-taken-edge bg-notice',
    text: 'text-ink',
    optional: true,
  },
  changeover: {
    label: 'One leaves, one arrives',
    pad: 'border-on-primary bg-linear-[135deg,var(--color-going)_50%,var(--color-coming)_50%]',
    text: 'text-on-primary',
  },
}

const day = ref(today.value)
const days = computed(
  () =>
    new Map(
      SITES.map((site) => [site.id, siteDay(reservations.value, site.id, day.value, today.value)]),
    ),
)
const status = (site: Site): SiteStatus => {
  const { look } = days.value.get(site.id)!
  return { look, label: LOOKS[look].label }
}

function setDay(event: Event) {
  // Clearing the box goes back to today.
  day.value = (event.target as HTMLInputElement).value || today.value
}

const siteId = ref<string | null>(null)
const site = computed(() => SITES.find((site) => site.id === siteId.value))
function selectSite(id: string) {
  stayId.value = null
  siteId.value = id === siteId.value ? null : id
}

/** Opened from the site's list. Closing it goes back to the site. */
const stayId = ref<string | null>(null)
const stay = computed(() => reservations.value.find((stay) => stay.id === stayId.value))
const people = computed(() => {
  if (!site.value) return []
  const { overdue, leaving, tonight, next } = days.value.get(site.value.id)!
  return [
    { label: 'Overdue', stay: overdue },
    { label: 'Leaving', stay: leaving },
    { label: tonight?.arrive === day.value ? 'Arriving' : 'Staying', stay: tonight },
    { label: 'Next', stay: next },
  ].flatMap(({ label, stay }) => (stay ? [{ label, stay }] : []))
})
</script>

<template>
  <main class="page py-6" :class="site ? 'max-lg:pb-112' : ''">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <h1 class="text-3xl font-bold">Map</h1>
      <div class="flex items-end gap-2">
        <label class="text-sm font-semibold">
          Day
          <input type="date" class="field mt-1" :value="day" @change="setDay" />
        </label>
        <button v-if="day !== today" type="button" class="btn-quiet" @click="day = today">
          Today
        </button>
      </div>
    </div>
    <div class="mt-4 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <SiteMap
        class="min-w-0"
        :sites="SITES"
        :selected-id="siteId"
        :looks="LOOKS"
        :status="status"
        @select="selectSite"
      />
      <ReservationDetails v-if="stay" :stay="stay" @close="stayId = null" />
      <section
        v-else-if="site"
        class="card side-panel border-2 border-accent p-4"
        :aria-label="`Site ${site.id}`"
      >
        <div class="flex items-start justify-between gap-3">
          <div>
            <h2 class="text-xl font-bold">Site {{ site.id }}</h2>
            <p class="text-ink-soft">{{ site.areaName }} · {{ formatDay(day) }}</p>
          </div>
          <button type="button" class="btn-quiet px-3!" @click="siteId = null">Close</button>
        </div>
        <p v-if="status(site).look === 'open'" class="mt-3 font-semibold">Available this night</p>
        <ul class="mt-3 space-y-2">
          <li v-for="person in people" :key="person.label">
            <button
              type="button"
              class="w-full rounded-control border border-line bg-card px-3 py-2 text-left hover:bg-page"
              @click="stayId = person.stay.id"
            >
              <span class="block text-sm text-ink-soft">{{ person.label }}</span>
              <strong class="block break-words">{{ person.stay.guestName }}</strong>
              <span class="block text-sm"
                >{{ formatDay(person.stay.arrive) }} to {{ formatDay(person.stay.depart) }}</span
              >
            </button>
          </li>
        </ul>
        <p v-if="!people.length" class="mt-2 text-ink-soft">No reservations coming up.</p>
      </section>
      <p v-else class="text-ink-soft max-lg:hidden">Tap a site to see who is there.</p>
    </div>
  </main>
</template>
