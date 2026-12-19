<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useTemplateRef } from 'vue'
import { IMAGES } from '../../campground/images'
import type { Site } from '../../shared/sites'
import SitePicture from './SitePicture.vue'

/** The map picture's own size. Site positions in campground/areas.ts use these units. */
const MAP = { width: 1200, height: 800 }
/** Map width as a multiple of the space it has. Phones start closer, so sites are big enough to tap. */
const ZOOM = { min: 1, max: 4, step: 0.5, phoneStart: 3, phoneBelow: 640 }

/** How a site can look: classes for its pad and number, and its name in the key under the map. */
export type Look = {
  label: string
  pad: string
  text: string
  /** Only in the key when the map shows it. */
  optional?: boolean
}
export type SiteStatus<L extends string = string> = { look: L; label: string }

const props = defineProps<{
  sites: Site[]
  selectedId: string | null
  looks: Record<string, Look>
  status: (site: Site) => SiteStatus
}>()
const emit = defineEmits<{ select: [id: string] }>()

const frame = useTemplateRef('frame')
const zoom = ref(1)

onMounted(() => {
  if (frame.value!.clientWidth < ZOOM.phoneBelow) void setZoom(ZOOM.phoneStart)
})

/** Zooms while keeping the middle of the view in the middle. */
async function setZoom(next: number) {
  const el = frame.value!
  const before = zoom.value
  zoom.value = Math.min(ZOOM.max, Math.max(ZOOM.min, next))
  const ratio = zoom.value / before
  const left = (el.scrollLeft + el.clientWidth / 2) * ratio - el.clientWidth / 2
  const top = (el.scrollTop + el.clientHeight / 2) * ratio - el.clientHeight / 2
  await nextTick()
  el.scrollTo({ left, top })
}

const percent = (part: number, whole: number) => `${(part / whole) * 100}%`

const shown = computed(() =>
  props.sites.map((site) => {
    const { look, label } = props.status(site)
    return {
      site,
      look,
      label: `Site ${site.id}, ${site.areaName}, $${site.rate} a night, ${label}`,
    }
  }),
)
const key = computed(() =>
  Object.entries(props.looks)
    .filter(([id, { optional }]) => !optional || shown.value.some(({ look }) => look === id))
    .map(([, look]) => look)
    // Two looks can share a name; the key only needs it once.
    .filter((look, index, all) => all.findIndex(({ label }) => label === look.label) === index),
)
</script>

<template>
  <div class="card relative overflow-hidden">
    <div
      ref="frame"
      class="aspect-square max-h-[80dvh] w-full overflow-auto overscroll-contain sm:aspect-3/2"
    >
      <div
        class="relative aspect-3/2"
        :style="{ width: `${zoom * 100}%`, containerType: 'inline-size' }"
      >
        <SitePicture :picture="IMAGES.map" class="absolute inset-0" />
        <button
          v-for="{ site, look, label } in shown"
          :key="site.id"
          type="button"
          class="group absolute grid -translate-1/2 place-items-center"
          :class="site.id === selectedId ? 'z-10' : ''"
          :style="{
            left: percent(site.x, MAP.width),
            top: percent(site.y, MAP.height),
            width: percent(site.pad.width, MAP.width),
            height: percent(site.pad.height, MAP.height),
          }"
          :aria-label="label"
          :aria-pressed="site.id === selectedId"
          @click="emit('select', site.id)"
        >
          <span
            class="absolute inset-0 rounded-[0.5cqw] border-[0.2cqw] transition-colors motion-reduce:transition-none"
            :class="site.id === selectedId ? 'border-on-accent bg-accent' : looks[look]!.pad"
            :style="{ rotate: `${site.turn}deg` }"
          />
          <span
            class="relative text-[1.25cqw] font-bold"
            :class="site.id === selectedId ? 'text-on-accent' : looks[look]!.text"
            >{{ site.id }}</span
          >
        </button>
      </div>
    </div>
    <div class="absolute top-3 right-3 flex flex-col gap-2">
      <button
        type="button"
        class="btn-quiet size-11 px-0! text-xl"
        aria-label="Zoom in"
        :disabled="zoom >= ZOOM.max"
        @click="setZoom(zoom + ZOOM.step)"
      >
        +
      </button>
      <button
        type="button"
        class="btn-quiet size-11 px-0! text-xl"
        aria-label="Zoom out"
        :disabled="zoom <= ZOOM.min"
        @click="setZoom(zoom - ZOOM.step)"
      >
        −
      </button>
    </div>
    <ul
      class="flex flex-wrap gap-x-5 gap-y-1 border-t border-line px-3 py-2 text-sm"
      aria-label="Map key"
    >
      <li v-for="look in key" :key="look.label" class="flex items-center gap-2">
        <span class="rounded bg-art-grass p-0.5">
          <span class="block size-4 rounded-sm border" :class="look.pad" />
        </span>
        {{ look.label }}
      </li>
    </ul>
  </div>
</template>
