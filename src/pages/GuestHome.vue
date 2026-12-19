<script setup lang="ts">
import { useRouter } from 'vue-router'
import { AREAS, SITES } from '../../campground/areas'
import { CAMPGROUND } from '../../campground/details'
import { AREA_IMAGES, IMAGES } from '../../campground/images'
import { dateIn } from '../../shared/dates'
import { lowestRate } from '../../shared/sites'
import SearchBox from '../components/SearchBox.vue'
import SitePicture from '../components/SitePicture.vue'
import { readSearch, writeSearch, type Search } from '../search'

const router = useRouter()
const search = readSearch({}, dateIn(CAMPGROUND.timeZone))

const areas = AREAS.map((area) => ({
  ...area,
  from: lowestRate(SITES.filter((site) => site.areaId === area.id)),
  picture: AREA_IMAGES[area.id],
}))

function findSites(search: Search) {
  void router.push({ path: '/sites', query: writeSearch(search) })
}
</script>

<template>
  <main>
    <section>
      <div class="relative h-144 sm:h-160">
        <SitePicture :picture="IMAGES.hero" class="absolute inset-0" />
        <div class="page relative pt-8 text-on-hero sm:pt-12">
          <h1 class="max-w-3xl text-4xl font-extrabold sm:text-6xl">
            {{ CAMPGROUND.tagline }}
          </h1>
          <p class="mt-3 max-w-xl text-lg font-medium">{{ CAMPGROUND.intro }}</p>
        </div>
      </div>
      <div class="page relative -mt-12">
        <SearchBox :search="search" button="Find a site" class="shadow-lg" @search="findSites" />
      </div>
    </section>

    <section class="page py-14">
      <ul class="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <li v-for="highlight in CAMPGROUND.highlights" :key="highlight.title">
          <h2 class="text-xl font-bold">{{ highlight.title }}</h2>
          <p class="mt-1 text-ink-soft">{{ highlight.text }}</p>
        </li>
      </ul>
    </section>

    <section class="page pb-14">
      <h2 class="text-3xl font-bold">Pick your spot</h2>
      <ul class="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <li
          v-for="area in areas"
          :key="area.id"
          class="card group relative flex flex-col overflow-hidden transition-shadow hover:shadow-lg motion-reduce:transition-none"
        >
          <SitePicture v-if="area.picture" :picture="area.picture" class="aspect-12/7" />
          <div class="flex grow flex-col p-4">
            <h3 class="text-xl font-bold">
              <!-- One link, stretched over the whole card, so screen readers hear a short name. -->
              <RouterLink
                :to="{ path: '/sites', query: { area: area.name } }"
                class="underline-offset-4 group-hover:underline after:absolute after:inset-0 after:rounded-card"
              >
                {{ area.name }}
              </RouterLink>
            </h3>
            <p class="mt-1 grow text-ink-soft">{{ area.blurb }}</p>
            <p class="mt-3">
              From <strong class="text-lg">${{ area.from }}</strong> a night
            </p>
          </div>
        </li>
      </ul>
      <RouterLink to="/sites" class="btn-accent mt-8">See the map</RouterLink>
    </section>

    <section class="bg-card py-14">
      <div class="page grid gap-8 md:grid-cols-2">
        <div>
          <h2 class="text-3xl font-bold">Getting here</h2>
          <p class="mt-3 max-w-prose">{{ CAMPGROUND.directions }}</p>
        </div>
        <dl class="grid grid-cols-2 content-start gap-4">
          <div>
            <dt class="text-ink-soft">Check-in</dt>
            <dd class="text-lg font-semibold">{{ CAMPGROUND.checkIn }}</dd>
          </div>
          <div>
            <dt class="text-ink-soft">Check-out</dt>
            <dd class="text-lg font-semibold">{{ CAMPGROUND.checkOut }}</dd>
          </div>
          <div>
            <dt class="text-ink-soft">Address</dt>
            <dd class="text-lg font-semibold">{{ CAMPGROUND.address }}</dd>
          </div>
          <div>
            <dt class="text-ink-soft">Phone</dt>
            <dd class="text-lg font-semibold">{{ CAMPGROUND.phone }}</dd>
          </div>
        </dl>
      </div>
    </section>
  </main>
</template>
