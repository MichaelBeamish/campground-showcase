<script setup lang="ts">
import { nextTick, onMounted, ref, useTemplateRef } from 'vue'
import { IMAGES } from '../../campground/images'
import type { Site } from '../../shared/sites'
import SitePicture from './SitePicture.vue'

/** The map picture's own size. Site positions in campground/areas.ts use these units. */
const MAP = { width: 1200, height: 800 }
/** Map width as a multiple of the space it has. Phones start closer, so sites are big enough to tap. */
const ZOOM = { min: 1, max: 4, step: 0.5, phoneStart: 3, phoneBelow: 640 }

const props = defineProps<{
  sites: Site[]
  selectedId: string | null
  /** Why a site can't be had for this search, or null if it can. */
  problem: (site: Site) => string | null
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

function describe(site: Site) {
  const problem = props.problem(site)
  return `Site ${site.id}, ${site.areaName}, $${site.rate} a night, ${problem ?? 'open'}`
}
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
          v-for="site in sites"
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
          :aria-label="describe(site)"
          :aria-pressed="site.id === selectedId"
          @click="emit('select', site.id)"
        >
          <span
            class="absolute inset-0 rounded-[0.5cqw] border-[0.2cqw] transition-colors motion-reduce:transition-none"
            :class="
              site.id === selectedId
                ? 'border-on-accent bg-accent'
                : !problem(site)
                  ? 'border-on-primary bg-primary group-hover:bg-primary-strong'
                  : 'border-map-taken-edge bg-map-taken'
            "
            :style="{ rotate: `${site.turn}deg` }"
          />
          <span
            class="relative text-[1.25cqw] font-bold"
            :class="
              site.id === selectedId
                ? 'text-on-accent'
                : !problem(site)
                  ? 'text-on-primary'
                  : 'text-ink'
            "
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
  </div>
</template>
