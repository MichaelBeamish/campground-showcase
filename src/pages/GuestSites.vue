<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { AREAS, SITES } from '../../campground/areas'
import { CAMPGROUND } from '../../campground/details'
import { dateIn } from '../../shared/dates'
import { fitsCamper, type Site } from '../../shared/sites'
import SearchBox from '../components/SearchBox.vue'
import SiteDetails from '../components/SiteDetails.vue'
import SiteMap from '../components/SiteMap.vue'
import { readSearch, writeSearch, type Search } from '../search'

const route = useRoute()
const router = useRouter()

const search = computed(() => readSearch(route.query, dateIn(CAMPGROUND.timeZone)))
const fits = (site: Site) => fitsCamper(site, search.value.length)
const fitCount = computed(() => SITES.filter(fits).length)

const selectedId = ref<string | null>(null)
const selected = computed(() => SITES.find((site) => site.id === selectedId.value))

/** Phones show the map or the list, one at a time. Larger screens show both. */
const phoneView = ref<'map' | 'list'>('map')

const groups = AREAS.map((area) => ({
  ...area,
  sites: SITES.filter((site) => site.areaId === area.id),
}))

function update(next: Search) {
  void router.push({ query: writeSearch(next) })
}
</script>

<template>
  <main class="page py-6" :class="selected ? 'pb-80 lg:pb-6' : ''">
    <h1 class="text-3xl font-bold">Sites & Map</h1>
    <SearchBox :search="search" button="Update" class="mt-4" @search="update" />

    <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
      <p role="status" class="font-semibold">
        <template v-if="search.length">
          {{ fitCount }} of {{ SITES.length }} sites fit a {{ search.length }}-foot camper
        </template>
        <template v-else>{{ SITES.length }} sites</template>
      </p>
      <div class="flex gap-2 lg:hidden" role="group" aria-label="View">
        <button
          v-for="view in ['map', 'list'] as const"
          :key="view"
          type="button"
          :class="phoneView === view ? 'btn-accent' : 'btn-quiet'"
          :aria-pressed="phoneView === view"
          @click="phoneView = view"
        >
          {{ view === 'map' ? 'Map' : 'List' }}
        </button>
      </div>
    </div>

    <div class="mt-4 grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
      <SiteMap
        :sites="SITES"
        :selected-id="selectedId"
        :fits="fits"
        class="lg:sticky lg:top-4 lg:block"
        :class="phoneView === 'map' ? '' : 'hidden'"
        @select="selectedId = $event"
      />
      <div>
        <SiteDetails
          v-if="selected"
          :site="selected"
          :fits="fits(selected)"
          class="max-lg:fixed max-lg:inset-x-2 max-lg:bottom-2 max-lg:z-20 lg:mb-6"
          @close="selectedId = null"
        />
        <div class="space-y-6 lg:block" :class="phoneView === 'list' ? '' : 'hidden'">
          <section v-for="group in groups" :key="group.id">
            <h2 class="text-lg font-bold">{{ group.name }}</h2>
            <p class="text-sm text-ink-soft">{{ group.blurb }}</p>
            <ul class="mt-2 grid grid-cols-2 gap-2">
              <li v-for="site in group.sites" :key="site.id">
                <button
                  type="button"
                  class="flex min-h-11 w-full items-center justify-between rounded-control border px-3 py-2 text-left"
                  :class="[
                    site.id === selectedId
                      ? 'border-accent-strong bg-accent text-on-accent'
                      : 'border-line bg-card hover:bg-page',
                    fits(site) ? '' : 'text-ink-soft',
                  ]"
                  :aria-pressed="site.id === selectedId"
                  @click="selectedId = site.id"
                >
                  <strong>{{ site.id }}</strong>
                  <span class="text-sm">{{
                    fits(site) ? `$${site.rate}` : site.maxLength ? 'Too short' : 'No campers'
                  }}</span>
                </button>
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  </main>
</template>
