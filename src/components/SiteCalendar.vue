<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import { isOpen, type Stay } from '../../shared/availability'
import { addDays, formatDay } from '../../shared/dates'
import type { Site } from '../../shared/sites'
import { canDepart, tapDay, type Pick } from '../pickNights'

const CALENDAR = {
  /** Days shown at once, and how far the Earlier and Later buttons move. */
  days: 28,
  step: 14,
  /** Days shown before the arrival, for guests who could come a little sooner. */
  lead: 3,
}

const props = defineProps<{
  sites: Site[]
  stays: Stay[]
  today: string
  /** The arrival the guest searched for: the calendar opens around it. */
  arrive: string
  depart: string
  pick: Pick | null
}>()
const emit = defineEmits<{ pick: [pick: Pick]; site: [id: string] }>()

const startFor = (arrive: string) => {
  const start = addDays(arrive, -CALENDAR.lead)
  return start < props.today ? props.today : start
}
const start = ref(startFor(props.arrive))

const days = computed(() =>
  Array.from({ length: CALENDAR.days }, (_, index) => {
    const date = addDays(start.value, index)
    const [weekday, month, day] = formatDay(date).replace(',', '').split(' ')
    return { date, weekday: weekday!, day: day!, month: index === 0 || day === '1' ? month! : '' }
  }),
)

// When the dates are changed elsewhere, bring them into view.
watch(
  () => props.arrive,
  (arrive) => {
    if (!days.value.some((day) => day.date === arrive)) start.value = startFor(arrive)
  },
)

function move(by: number) {
  const next = addDays(start.value, by)
  start.value = next < props.today ? props.today : next
}

const rows = computed(() =>
  props.sites.map((site) => ({
    site,
    cells: days.value.map(({ date }) => {
      const pick = props.pick?.siteId === site.id ? props.pick : null
      const open = isOpen(props.stays, site.id, date, addDays(date, 1))
      const chosen =
        !!pick && date >= pick.arrive && (pick.depart ? date < pick.depart : date === pick.arrive)
      const leaving = canDepart(props.stays, pick, site.id, date)
      return {
        date,
        open,
        chosen,
        leaving,
        label: `Site ${site.id}, ${formatDay(date)}, ${
          chosen ? 'your stay' : leaving ? 'leave this day' : open ? 'open' : 'booked'
        }`,
      }
    }),
  })),
)

/** The guest's dates, marked along the top: the nights, then the day they leave. */
const chosen = computed(() =>
  props.pick && !props.pick.depart
    ? { arrive: props.pick.arrive, depart: null }
    : { arrive: props.arrive, depart: props.depart },
)
function mark(date: string): 'night' | 'leave' | null {
  const { arrive, depart } = chosen.value
  if (date === depart) return 'leave'
  return date === arrive || (depart && date > arrive && date < depart) ? 'night' : null
}
const header = computed(() => days.value.map((day) => ({ ...day, mark: mark(day.date) })))
const MARKS = {
  night: { class: 'bg-accent text-on-accent', label: ', your stay' },
  leave: { class: 'bg-accent/35', label: ', you leave' },
}

const choosing = computed(() => props.pick && !props.pick.depart)

function tap(siteId: string, date: string) {
  const next = tapDay(props.stays, props.pick, siteId, date)
  if (next && next !== props.pick) emit('pick', next)
}

/** Arrow keys move between days, so Tab doesn't have to pass through every one ("roving tabindex"). */
const table = useTemplateRef('table')
const focus = ref({ row: 0, column: 0 })
// By ID, because the list is rebuilt on every search even when the sites are the same.
watch(
  [() => props.sites.map((site) => site.id).join(), start],
  () => (focus.value = { row: 0, column: 0 }),
)

async function onKey(event: KeyboardEvent) {
  const moves: Record<string, [number, number]> = {
    ArrowUp: [-1, 0],
    ArrowDown: [1, 0],
    ArrowLeft: [0, -1],
    ArrowRight: [0, 1],
  }
  const step = moves[event.key]
  if (!step) return
  event.preventDefault()
  const limit = (value: number, max: number) => Math.min(max, Math.max(0, value))
  focus.value = {
    row: limit(focus.value.row + step[0], rows.value.length - 1),
    column: limit(focus.value.column + step[1], days.value.length - 1),
  }
  await nextTick()
  table.value?.querySelector<HTMLElement>('td button[tabindex="0"]')?.focus()
}
</script>

<template>
  <div class="card overflow-hidden">
    <div class="flex flex-wrap items-center justify-between gap-3 border-b border-line p-3">
      <p role="status" class="font-semibold">
        <template v-if="choosing">
          Site {{ pick!.siteId }} from {{ formatDay(pick!.arrive) }}. Now tap the day you leave.
        </template>
        <template v-else>Tap the first night of your stay.</template>
      </p>
      <div class="flex gap-2">
        <button
          type="button"
          class="btn-quiet px-4!"
          :class="start <= today ? 'opacity-50' : ''"
          :disabled="start <= today"
          @click="move(-CALENDAR.step)"
        >
          Earlier
        </button>
        <button type="button" class="btn-quiet px-4!" @click="move(CALENDAR.step)">Later</button>
      </div>
    </div>

    <slot />

    <div class="max-h-[70dvh] overflow-auto overscroll-contain">
      <table ref="table" role="grid" class="border-separate border-spacing-0 text-center text-sm">
        <caption class="sr-only">
          Open and booked nights, one site in each row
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
              :aria-label="formatDay(day.date) + (day.mark ? MARKS[day.mark].label : '')"
              class="sticky top-0 z-10 min-w-11 border-b border-line bg-card px-0.5 py-1 font-medium"
            >
              <span class="block h-4 text-xs font-bold text-primary">{{ day.month }}</span>
              <span class="block rounded-md py-0.5" :class="day.mark && MARKS[day.mark].class">
                <span class="block text-xs" :class="day.mark ? '' : 'text-ink-soft'">{{
                  day.weekday
                }}</span>
                <span class="block font-bold">{{ day.day }}</span>
              </span>
            </th>
          </tr>
        </thead>
        <tbody @keydown="onKey">
          <tr v-for="({ site, cells }, row) in rows" :key="site.id">
            <th scope="row" class="sticky left-0 z-10 border-r border-line bg-card p-0.5">
              <button
                type="button"
                class="min-h-10 w-12 rounded-control font-bold underline decoration-line underline-offset-4 hover:bg-page"
                :aria-label="`Details of site ${site.id}`"
                @click="emit('site', site.id)"
              >
                {{ site.id }}
              </button>
            </th>
            <td v-for="(cell, column) in cells" :key="cell.date" class="p-0.5">
              <button
                type="button"
                class="block h-10 w-full scroll-mt-20 scroll-ml-16 rounded-md border text-ink-soft"
                :class="
                  cell.chosen
                    ? 'border-accent-strong bg-accent'
                    : cell.leaving
                      ? 'border-2 border-dashed border-accent-strong bg-card'
                      : cell.open
                        ? 'border-open-edge bg-open hover:border-primary'
                        : 'cursor-not-allowed border-taken-edge bg-taken'
                "
                :tabindex="row === focus.row && column === focus.column ? 0 : -1"
                :aria-label="cell.label"
                :aria-disabled="!cell.open && !cell.leaving"
                @focus="focus = { row, column }"
                @click="tap(site.id, cell.date)"
              >
                <svg
                  v-if="!cell.open && !cell.leaving"
                  viewBox="0 0 8 8"
                  class="mx-auto size-2 stroke-current opacity-60"
                  aria-hidden="true"
                >
                  <path d="m1 1 6 6m0-6-6 6" />
                </svg>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <ul class="flex flex-wrap gap-x-5 gap-y-1 border-t border-line p-3 text-sm">
      <li class="flex items-center gap-2">
        <span class="size-4 rounded border border-open-edge bg-open" /> Open
      </li>
      <li class="flex items-center gap-2">
        <span
          class="grid size-4 place-items-center rounded border border-taken-edge bg-taken text-ink-soft"
          ><svg viewBox="0 0 8 8" class="size-2 stroke-current opacity-60" aria-hidden="true">
            <path d="m1 1 6 6m0-6-6 6" /></svg
        ></span>
        Booked
      </li>
      <li class="flex items-center gap-2">
        <span class="size-4 rounded border border-accent-strong bg-accent" /> Your stay
      </li>
    </ul>
  </div>
</template>
