<script setup lang="ts">
import { computed, ref } from 'vue'
import { SITES } from '../../campground/areas'
import { addDays, formatDay, nightsBetween } from '../../shared/dates'
import type { Reservation } from '../../shared/reservation'
import { CALENDAR } from '../calendarDays'
import CalendarGrid from '../components/CalendarGrid.vue'
import ReservationDetails from '../components/ReservationDetails.vue'
import { isOverdue } from '../hostDay'
import { STATUS_LABELS } from '../hostSearch'
import { reservations, today } from '../reservations'

const BARS = {
  booked: { label: STATUS_LABELS.booked, class: 'border-coming bg-coming text-on-primary' },
  here: { label: STATUS_LABELS['checked-in'], class: 'border-primary bg-primary text-on-primary' },
  left: { label: STATUS_LABELS['checked-out'], class: 'border-line bg-line text-ink' },
  overdue: { label: 'Overdue', class: 'border-map-taken-edge bg-notice text-ink' },
}

function look(stay: Reservation): keyof typeof BARS {
  if (isOverdue(stay, today.value)) return 'overdue'
  if (stay.status === 'checked-in') return 'here'
  return stay.status === 'checked-out' ? 'left' : 'booked'
}

const start = ref(addDays(today.value, -CALENDAR.lead))
const mark = (date: string) =>
  date === today.value ? { class: 'bg-accent text-on-accent', label: ', today' } : null

/** Each site's stays in view, as bars. A bar runs from midday to midday, so a changeover shows both guests. */
const bars = computed(() => {
  const end = addDays(start.value, CALENDAR.days)
  const percent = (days: number) => `${(days / CALENDAR.days) * 100}%`
  return SITES.map((site) =>
    reservations.value
      .filter(
        (stay) =>
          stay.siteId === site.id &&
          stay.status !== 'cancelled' &&
          stay.arrive < end &&
          stay.depart >= start.value,
      )
      .map((stay) => {
        const from = Math.max(0, nightsBetween(start.value, stay.arrive) + 0.5)
        const to = Math.min(CALENDAR.days, nightsBetween(start.value, stay.depart) + 0.5)
        return { stay, look: look(stay), left: percent(from), width: percent(to - from) }
      })
      .sort((a, b) => a.stay.arrive.localeCompare(b.stay.arrive)),
  )
})

const selectedId = ref<string | null>(null)
const selected = computed(() => reservations.value.find((stay) => stay.id === selectedId.value))
const select = (id: string) => (selectedId.value = id === selectedId.value ? null : id)
</script>

<template>
  <main class="page py-6" :class="selected ? 'max-lg:pb-112' : ''">
    <h1 class="text-3xl font-bold">Calendar</h1>
    <div
      class="mt-4 grid items-start gap-5"
      :class="selected ? 'lg:grid-cols-[minmax(0,1fr)_22rem]' : ''"
    >
      <CalendarGrid
        v-model:start="start"
        class="min-w-0"
        :sites="SITES"
        :mark="mark"
        caption="Reservations, one site in each row"
      >
        <template #status>Tap a stay to see the guest.</template>
        <template #site="{ site }">
          <span class="grid h-10 w-12 place-items-center font-bold">{{ site.id }}</span>
        </template>
        <template #row="{ row }">
          <td :colspan="CALENDAR.days" class="relative border-b border-line/60 p-0">
            <button
              v-for="{ stay, look: id, left, width } in bars[row]"
              :key="stay.id"
              type="button"
              class="absolute inset-y-1 scroll-ml-16 overflow-clip rounded-md border-2 text-left text-sm font-semibold"
              :class="
                stay.id === selectedId
                  ? 'border-on-accent bg-accent text-on-accent'
                  : BARS[id].class
              "
              :style="{ left, width }"
              :aria-label="`${stay.guestName}, site ${stay.siteId}, ${formatDay(stay.arrive)} to ${formatDay(stay.depart)}, ${BARS[id].label}`"
              :aria-pressed="stay.id === selectedId"
              @click="select(stay.id)"
            >
              <!-- Sticky, so the name stays in view while its bar scrolls past. -->
              <span class="sticky left-14 inline-block max-w-full truncate px-1.5 align-middle">{{
                stay.guestName
              }}</span>
            </button>
          </td>
        </template>
        <template #key>
          <li v-for="bar in BARS" :key="bar.label" class="flex items-center gap-2">
            <span class="size-4 rounded border-2" :class="bar.class" /> {{ bar.label }}
          </li>
        </template>
      </CalendarGrid>
      <ReservationDetails v-if="selected" :stay="selected" @close="selectedId = null" />
    </div>
  </main>
</template>
