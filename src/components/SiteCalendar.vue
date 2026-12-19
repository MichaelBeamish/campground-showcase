<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { isOpen, type Stay } from '../../shared/availability'
import { addDays, formatDay } from '../../shared/dates'
import type { Site } from '../../shared/sites'
import { CALENDAR, calendarDays } from '../calendarDays'
import { canDepart, tapDay, type Pick } from '../pickNights'
import CalendarGrid from './CalendarGrid.vue'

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

const days = computed(() => calendarDays(start.value))

// When the dates are changed elsewhere, bring them into view.
watch(
  () => props.arrive,
  (arrive) => {
    if (!days.value.some((day) => day.date === arrive)) start.value = startFor(arrive)
  },
)

const rows = computed(() =>
  props.sites.map((site) =>
    days.value.map(({ date }) => {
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
          chosen ? 'your stay' : leaving ? 'leave this day' : open ? 'available' : 'unavailable'
        }`,
      }
    }),
  ),
)

/** The guest's dates, marked along the top: the nights, then the day they leave. */
const chosen = computed(() =>
  props.pick && !props.pick.depart
    ? { arrive: props.pick.arrive, depart: null }
    : { arrive: props.arrive, depart: props.depart },
)
function mark(date: string) {
  const { arrive, depart } = chosen.value
  if (date === depart) return { class: 'bg-accent/35', label: ', you leave' }
  return date === arrive || (depart && date > arrive && date < depart)
    ? { class: 'bg-accent text-on-accent', label: ', your stay' }
    : null
}

const choosing = computed(() => props.pick && !props.pick.depart)

function tap(siteId: string, date: string) {
  const next = tapDay(props.stays, props.pick, siteId, date)
  if (next && next !== props.pick) emit('pick', next)
}

/** Arrow keys move between days, so Tab doesn't have to pass through every one ("roving tabindex"). */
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
  const grid = (event.target as HTMLElement).closest('tbody')
  if (!step || !grid) return
  event.preventDefault()
  const limit = (value: number, max: number) => Math.min(max, Math.max(0, value))
  focus.value = {
    row: limit(focus.value.row + step[0], rows.value.length - 1),
    column: limit(focus.value.column + step[1], days.value.length - 1),
  }
  await nextTick()
  grid.querySelector<HTMLElement>('td button[tabindex="0"]')?.focus()
}
</script>

<template>
  <CalendarGrid
    v-model:start="start"
    :sites="sites"
    :earliest="today"
    :mark="mark"
    caption="Available and unavailable nights, one site in each row"
    @keydown="onKey"
  >
    <template #status>
      <template v-if="choosing">
        Site {{ pick!.siteId }} from {{ formatDay(pick!.arrive) }}. Now tap the day you leave.
      </template>
      <template v-else>Tap the first night of your stay.</template>
    </template>
    <slot />
    <template #site="{ site }">
      <button
        type="button"
        class="min-h-10 w-12 rounded-control font-bold underline decoration-line underline-offset-4 hover:bg-page"
        :aria-label="`Details of site ${site.id}`"
        @click="emit('site', site.id)"
      >
        {{ site.id }}
      </button>
    </template>
    <template #row="{ site, row }">
      <td v-for="(cell, column) in rows[row]" :key="cell.date" class="p-0.5">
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
    </template>
    <template #key>
      <li class="flex items-center gap-2">
        <span class="size-4 rounded border border-open-edge bg-open" /> Available
      </li>
      <li class="flex items-center gap-2">
        <span
          class="grid size-4 place-items-center rounded border border-taken-edge bg-taken text-ink-soft"
          ><svg viewBox="0 0 8 8" class="size-2 stroke-current opacity-60" aria-hidden="true">
            <path d="m1 1 6 6m0-6-6 6" /></svg
        ></span>
        Unavailable
      </li>
      <li class="flex items-center gap-2">
        <span class="size-4 rounded border border-accent-strong bg-accent" /> Your stay
      </li>
    </template>
  </CalendarGrid>
</template>
