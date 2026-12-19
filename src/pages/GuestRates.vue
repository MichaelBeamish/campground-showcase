<script setup lang="ts">
import { AREAS, KINDS, SITES } from '../../campground/areas'
import { AREA_IMAGES } from '../../campground/images'
import { BOOKING } from '../../shared/booking'
import SitePicture from '../components/SitePicture.vue'

// Worked out from the sites themselves, so this page can't disagree with what booking charges.
const areas = AREAS.map((area) => {
  const sites = SITES.filter((site) => site.areaId === area.id)
  const rates = sites.map((site) => site.rate)
  const [low, high] = [Math.min(...rates), Math.max(...rates)]
  const longest = Math.max(...sites.map((site) => site.maxLength ?? 0))
  return {
    ...area,
    kindLabel: KINDS[area.kind].label,
    count: sites.length,
    price: low === high ? `$${low}` : `$${low} to $${high}`,
    longest: longest ? `Up to ${longest} feet` : null,
    offers: [...new Set(sites.flatMap((site) => site.hookups))].join(', ') || 'None',
    picture: AREA_IMAGES[area.id],
  }
})
</script>

<template>
  <main class="page py-8">
    <h1 class="text-4xl font-extrabold">Rates</h1>
    <p class="mt-3 max-w-prose text-lg">
      Prices are per site, per night, all year. Stay up to {{ BOOKING.maxNights }} nights at a time.
    </p>
    <ul class="mt-8 grid gap-5 md:grid-cols-2">
      <li v-for="area in areas" :key="area.id" class="card flex flex-col overflow-hidden">
        <SitePicture v-if="area.picture" :picture="area.picture" class="h-52" />
        <div class="flex grow flex-col p-4">
          <div class="flex flex-wrap items-baseline justify-between gap-x-4">
            <h2 class="text-2xl font-bold">{{ area.name }}</h2>
            <p>
              <strong class="text-2xl">{{ area.price }}</strong> a night
            </p>
          </div>
          <p class="mt-1 text-ink-soft">{{ area.blurb }}</p>
          <dl class="mt-4 grid grow grid-cols-2 content-start gap-3">
            <div>
              <dt class="text-sm text-ink-soft">{{ area.kindLabel }}s</dt>
              <dd class="font-semibold">{{ area.count }}</dd>
            </div>
            <div>
              <dt class="text-sm text-ink-soft">Hookups</dt>
              <dd class="font-semibold">{{ area.offers }}</dd>
            </div>
            <div v-if="area.longest">
              <dt class="text-sm text-ink-soft">Camper length</dt>
              <dd class="font-semibold">{{ area.longest }}</dd>
            </div>
          </dl>
          <RouterLink
            :to="{ path: '/sites', query: { area: area.name } }"
            class="btn-quiet mt-4 self-start"
            >See {{ area.name }} sites</RouterLink
          >
        </div>
      </li>
    </ul>
  </main>
</template>
