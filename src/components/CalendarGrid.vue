<script setup lang="ts">
/** The frame of both calendars: sites down the side, days along the top. The page fills in the rows. */
import { computed } from 'vue'
import { addDays, formatDay } from '../../shared/dates'
import type { Site } from '../../shared/sites'
import { CALENDAR, calendarDays } from '../calendarDays'

const props = defineProps<{
  sites: Site[]
  caption: string
  /** Earlier days can't be shown. */
  earliest?: string
  /** Highlights a day along the top. */
  mark: (date: string) => { class: string; label: string } | null
}>()
defineSlots<{
  status(): unknown
  default?(): unknown
  site(props: { site: Site }): unknown
  row(props: { site: Site; row: number }): unknown
  key(): unknown
}>()
const start = defineModel<string>('start', { required: true })

const header = computed(() =>
  calendarDays(start.value).map((day) => ({ ...day, mark: props.mark(day.date) })),
)
const atEarliest = computed(() => !!props.earliest && start.value <= props.earliest)

function move(by: number) {
  const next = addDays(start.value, by)
  start.value = props.earliest && next < props.earliest ? props.earliest : next
}
</script>

<template>
  <div class="card overflow-hidden">
    <div class="flex flex-wrap items-center justify-between gap-3 border-b border-line p-3">
      <p role="status" class="font-semibold"><slot name="status" /></p>
      <div class="flex gap-2">
        <button
          type="button"
          class="btn-quiet px-4!"
          :class="atEarliest ? 'opacity-50' : ''"
          :disabled="atEarliest"
          @click="move(-CALENDAR.step)"
        >
          Earlier
        </button>
        <button type="button" class="btn-quiet px-4!" @click="move(CALENDAR.step)">Later</button>
      </div>
    </div>

    <slot />

    <div class="max-h-[70dvh] overflow-auto overscroll-contain">
      <table role="grid" class="border-separate border-spacing-0 text-center text-sm">
        <caption class="sr-only">
          {{
            caption
          }}
        </caption>
        <thead>
          <tr>
            <th
              scope="col"
              class="sticky top-0 left-0 z-20 border-r border-b border-line bg-card px-2"
            >
              Site
            </th>
            <th
              v-for="day in header"
              :key="day.date"
              scope="col"
              :aria-label="formatDay(day.date) + (day.mark?.label ?? '')"
              class="sticky top-0 z-10 min-w-11 border-b border-line bg-card px-0.5 py-1 font-medium"
            >
              <span class="block h-4 text-xs font-bold text-primary">{{ day.month }}</span>
              <span class="block rounded-md py-0.5" :class="day.mark?.class">
                <span class="block text-xs" :class="day.mark ? '' : 'text-ink-soft'">{{
                  day.weekday
                }}</span>
                <span class="block font-bold">{{ day.day }}</span>
              </span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(site, row) in sites" :key="site.id">
            <th scope="row" class="sticky left-0 z-10 border-r border-line bg-card p-0.5">
              <slot name="site" :site="site" />
            </th>
            <slot name="row" :site="site" :row="row" />
          </tr>
        </tbody>
      </table>
    </div>

    <ul class="flex flex-wrap gap-x-5 gap-y-1 border-t border-line p-3 text-sm">
      <slot name="key" />
    </ul>
  </div>
</template>
