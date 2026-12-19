<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { AREAS, SITES } from '../../campground/areas'
import { CAMPGROUND } from '../../campground/details'
import { isOpen, type Stay } from '../../shared/availability'
import { datesProblem } from '../../shared/booking'
import { dateIn, formatDay } from '../../shared/dates'
import { fitsCamper, type Site } from '../../shared/sites'
import { getBookedStays } from '../api'
import { addToCart, inCart } from '../cart'
import FilterBar from '../components/FilterBar.vue'
import SearchBox from '../components/SearchBox.vue'
import SiteCalendar from '../components/SiteCalendar.vue'
import SiteDetails from '../components/SiteDetails.vue'
import SiteMap, { type Look, type SiteStatus } from '../components/SiteMap.vue'
import {
  countFilters,
  matchesFilters,
  NO_FILTERS,
  readFilters,
  writeFilters,
  type Filters,
} from '../filters'
import type { Pick } from '../pickNights'
import { readSearch, writeSearch, type Search } from '../search'

const VIEWS = [
  { id: 'map', label: 'Map' },
  { id: 'list', label: 'List' }, // larger screens show it beside the map
  { id: 'calendar', label: 'Calendar' },
] as const
type View = (typeof VIEWS)[number]['id']

const route = useRoute()
const router = useRouter()
const today = dateIn(CAMPGROUND.timeZone)

/** The page address holds the search, the filters and the view, so Back, reload and sharing all work. */
const search = computed(() => readSearch(route.query, today))
const filters = computed(() => readFilters(route.query))
const view = computed<View>(() => VIEWS.find(({ id }) => id === route.query.view)?.id ?? 'map')

function go(change: { search?: Search; filters?: Filters; view?: View }) {
  const next = change.view ?? view.value
  void router.push({
    query: {
      ...writeSearch(change.search ?? search.value),
      ...writeFilters(change.filters ?? filters.value),
      ...(next === 'map' ? {} : { view: next }),
    },
  })
}

const stays = ref<Stay[]>([])
const loading = ref<'busy' | 'ready' | 'failed'>('busy')
async function load() {
  loading.value = 'busy'
  try {
    stays.value = await getBookedStays()
    loading.value = 'ready'
  } catch (error) {
    console.error(error)
    loading.value = 'failed'
  }
}
onMounted(load)

const fits = (site: Site) => fitsCamper(site, search.value.length)
/** Why nobody could book these dates, such as a stay that is too long. */
const wrongDates = computed(() => datesProblem(search.value, today))
const open = (site: Site) =>
  !wrongDates.value && isOpen(stays.value, site.id, search.value.arrive, search.value.depart)

/** Sites that suit the guest, whatever the dates: what the calendar shows. */
const suitable = computed(() =>
  SITES.filter((site) => fits(site) && matchesFilters(site, filters.value)),
)
const results = computed(() => suitable.value.filter(open))
/** The calendar's checkbox. With no open sites it is ignored, so the calendar can still show other dates. */
const onlyOpen = ref(false)
const calendarSites = computed(() =>
  onlyOpen.value && results.value.length ? results.value : suitable.value,
)

/** A red edge always means someone else has the site. Faded means the guest's own search ruled it out. */
const NO_MATCH = "Doesn't match your search"
const LOOKS = {
  open: {
    label: 'Available',
    pad: 'border-on-primary bg-primary group-hover:bg-primary-strong',
    text: 'text-on-primary',
  },
  taken: {
    label: 'Unavailable',
    pad: 'border-map-taken-edge bg-map-taken',
    text: 'text-ink',
  },
  other: {
    label: NO_MATCH,
    pad: 'border-card/60 bg-card/40',
    text: 'text-ink-soft',
    optional: true,
  },
  otherTaken: {
    label: NO_MATCH,
    pad: 'border-map-taken-edge/75 bg-card/40',
    text: 'text-ink-soft',
    optional: true,
  },
} satisfies Record<string, Look>

/** What a site is to this guest. The word "booked" is kept for the guest's own bookings. */
function status(site: Site): SiteStatus<keyof typeof LOOKS> {
  if (!fits(site)) {
    const label = site.maxLength ? 'Too short for your camper' : "Doesn't take campers"
    return { look: open(site) || wrongDates.value ? 'other' : 'otherTaken', label }
  }
  if (wrongDates.value) return { look: 'other', label: wrongDates.value }
  if (!matchesFilters(site, filters.value)) {
    return open(site)
      ? { look: 'other', label: "Available, but doesn't match your filters" }
      : { look: 'otherTaken', label: "Unavailable, and doesn't match your filters" }
  }
  return open(site)
    ? { look: 'open', label: 'available' }
    : { look: 'taken', label: 'Unavailable on these dates' }
}

const groups = computed(() =>
  AREAS.map((area) => ({
    ...area,
    sites: results.value.filter((site) => site.areaId === area.id),
  })).filter((area) => area.sites.length),
)

const selectedId = ref<string | null>(null)
const selected = computed(() => SITES.find((site) => site.id === selectedId.value))

/** A stay begun on the calendar but not finished. Once it has both days, it becomes the search. */
const started = ref<Pick | null>(null)
// A new search or filter (or the Back button) means starting over. Switching views doesn't.
watch([() => JSON.stringify(search.value), () => JSON.stringify(filters.value)], () => {
  started.value = null
})
const pick = computed<Pick | null>(
  () =>
    started.value ??
    (selected.value && open(selected.value)
      ? { siteId: selected.value.id, arrive: search.value.arrive, depart: search.value.depart }
      : null),
)

function choose(next: Pick) {
  if (!next.depart) {
    started.value = next
    selectedId.value = null
    return
  }
  started.value = null
  selectedId.value = next.siteId
  go({ search: { ...search.value, arrive: next.arrive, depart: next.depart } })
}

/** Choosing the same site again closes it. */
function select(id: string | null) {
  started.value = null
  selectedId.value = id === selectedId.value ? null : id
}

/** From an unavailable site's details: it must be on the calendar, even if such sites were hidden. */
function seeOpenDates() {
  onlyOpen.value = false
  go({ view: 'calendar' })
}
</script>

<template>
  <main class="page py-6" :class="selected ? 'pb-96 lg:pb-6' : ''">
    <h1 class="text-3xl font-bold">Sites & Map</h1>
    <SearchBox :search="search" button="Update" class="mt-4" @search="go({ search: $event })" />
    <FilterBar
      class="mt-4"
      :filters="filters"
      :candidates="SITES.filter((site) => fits(site) && open(site))"
      @change="go({ filters: $event })"
    />

    <div class="mt-5 flex flex-wrap items-center justify-between gap-3">
      <p role="status">
        <template v-if="loading === 'busy'">Checking available sites…</template>
        <template v-else-if="loading === 'ready'">
          <strong>{{ results.length }} of {{ SITES.length }} sites</strong>
          available {{ formatDay(search.arrive) }} to {{ formatDay(search.depart) }}
        </template>
      </p>
      <div class="flex gap-2" role="group" aria-label="View">
        <button
          v-for="{ id, label } in VIEWS"
          :key="id"
          type="button"
          class="px-4!"
          :class="[
            view === id ? 'btn-accent' : 'btn-quiet',
            id === 'list' ? 'lg:hidden' : '',
            id === 'map' && view === 'list' ? 'lg:bg-accent' : '',
          ]"
          :aria-pressed="view === id"
          @click="go({ view: id })"
        >
          {{ label }}
        </button>
      </div>
    </div>

    <div v-if="loading === 'failed'" class="card mt-4 p-6" role="alert">
      <p class="font-semibold">We couldn't check which sites are available.</p>
      <button type="button" class="btn-accent mt-3" @click="load">Try again</button>
    </div>

    <div v-else-if="loading === 'ready' && !results.length" class="card mt-4 p-6">
      <template v-if="wrongDates">
        <p class="text-lg font-semibold">{{ wrongDates }}.</p>
        <p class="mt-1">Please change your dates and search again.</p>
      </template>
      <template v-else-if="suitable.length">
        <p class="text-lg font-semibold">
          Nothing that suits you is available for all of these dates.
        </p>
        <p class="mt-1">{{ suitable.length }} of our sites would suit you on other dates.</p>
        <button
          v-if="view !== 'calendar'"
          type="button"
          class="btn-accent mt-3"
          @click="go({ view: 'calendar' })"
        >
          See when they're available
        </button>
      </template>
      <p v-else-if="!countFilters(filters)" class="text-lg font-semibold">
        None of our sites fit a camper that long.
      </p>
      <template v-else>
        <p class="text-lg font-semibold">No site matches your camper and filters.</p>
        <button type="button" class="btn-accent mt-3" @click="go({ filters: NO_FILTERS })">
          Clear filters
        </button>
      </template>
    </div>

    <div
      v-if="loading !== 'failed'"
      class="mt-4 grid items-start gap-6"
      :class="[
        view === 'calendar' && !selected ? '' : 'lg:grid-cols-[minmax(0,1fr)_22rem]',
        loading === 'busy' ? 'opacity-50' : '',
      ]"
      :inert="loading === 'busy'"
    >
      <SiteCalendar
        v-if="view === 'calendar' && suitable.length"
        class="min-w-0"
        :sites="calendarSites"
        :stays="stays"
        :today="today"
        :arrive="search.arrive"
        :depart="search.depart"
        :pick="pick"
        @pick="choose"
        @site="select"
      >
        <label
          v-if="results.length"
          class="flex min-h-11 items-center gap-3 border-b border-line px-3 py-2 text-sm font-semibold"
        >
          <input v-model="onlyOpen" type="checkbox" class="size-5 shrink-0 accent-primary" />
          Only show sites available {{ formatDay(search.arrive) }} to {{ formatDay(search.depart) }}
        </label>
      </SiteCalendar>
      <SiteMap
        v-else-if="view !== 'calendar'"
        :sites="SITES"
        :selected-id="selectedId"
        :looks="LOOKS"
        :status="status"
        class="min-w-0 lg:sticky lg:top-4 lg:block"
        :class="view === 'list' ? 'hidden' : ''"
        @select="select"
      />
      <div>
        <SiteDetails
          v-if="selected"
          :site="selected"
          :arrive="search.arrive"
          :depart="search.depart"
          :status="status(selected)"
          :other-dates="view !== 'calendar' && suitable.includes(selected)"
          class="max-lg:fixed max-lg:inset-x-2 max-lg:bottom-2 max-lg:z-30 lg:mb-6"
          :in-cart="inCart(selected.id, search.arrive, search.depart)"
          @add="addToCart({ siteId: selected.id, ...search })"
          @close="select(null)"
          @calendar="seeOpenDates"
        />
        <div
          v-if="view !== 'calendar'"
          class="space-y-6 lg:block"
          :class="view === 'list' ? '' : 'hidden'"
        >
          <section v-for="group in groups" :key="group.id">
            <h2 class="text-lg font-bold">{{ group.name }}</h2>
            <p class="text-sm text-ink-soft">{{ group.blurb }}</p>
            <ul class="mt-2 grid grid-cols-2 gap-2">
              <li v-for="site in group.sites" :key="site.id">
                <button
                  type="button"
                  class="flex min-h-11 w-full items-center justify-between rounded-control border px-3 py-2 text-left"
                  :class="
                    site.id === selectedId
                      ? 'border-accent-strong bg-accent text-on-accent'
                      : 'border-line bg-card hover:bg-page'
                  "
                  :aria-pressed="site.id === selectedId"
                  @click="select(site.id)"
                >
                  <strong>{{ site.id }}</strong>
                  <span class="text-sm">${{ site.rate }}</span>
                </button>
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  </main>
</template>
