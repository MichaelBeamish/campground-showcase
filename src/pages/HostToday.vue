<script setup lang="ts">
import { computed, ref } from 'vue'
import { SITES } from '../../campground/areas'
import { formatDay } from '../../shared/dates'
import type { Reservation } from '../../shared/reservation'
import ReservationDetails from '../components/ReservationDetails.vue'
import StayList from '../components/StayList.vue'
import { todayAt } from '../hostDay'
import { reservations, today } from '../reservations'

const day = computed(() => todayAt(reservations.value, today.value))
const counts = computed(() => [
  { label: 'Arriving', value: day.value.arriving.length },
  { label: 'Leaving', value: day.value.leaving.length },
  { label: 'Staying tonight', value: day.value.tonight.length },
  { label: 'Available tonight', value: SITES.length - day.value.taken },
])

const due = (stay: Reservation) =>
  stay.status === 'booked'
    ? `Was due ${formatDay(stay.arrive)}`
    : `Should have left ${formatDay(stay.depart)}`

const done = (stay: Reservation) =>
  stay.status === 'booked' ? '' : stay.status === 'checked-in' ? 'Checked in' : 'Checked out'
const gone = (stay: Reservation) => (stay.status === 'checked-out' ? 'Checked out' : '')

const selectedId = ref<string | null>(null)
const selected = computed(() => reservations.value.find((stay) => stay.id === selectedId.value))
const select = (id: string) => (selectedId.value = id === selectedId.value ? null : id)
</script>

<template>
  <main class="page py-6" :class="selected ? 'max-lg:pb-112' : ''">
    <h1 class="text-3xl font-bold">Today</h1>
    <p class="text-ink-soft">{{ formatDay(today) }}</p>

    <dl class="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
      <div v-for="count in counts" :key="count.label" class="card flex flex-col-reverse p-4">
        <dt class="text-ink-soft">{{ count.label }}</dt>
        <dd class="font-display text-3xl font-bold">{{ count.value }}</dd>
      </div>
    </dl>

    <div
      class="mt-5 grid items-start gap-5"
      :class="selected ? 'lg:grid-cols-[minmax(0,1fr)_22rem]' : ''"
    >
      <div class="grid items-start gap-5" :class="selected ? '' : 'lg:grid-cols-2'">
        <StayList
          v-if="day.overdue.length"
          title="Overdue"
          empty=""
          class="border-2 border-map-taken-edge lg:col-span-full"
          :stays="day.overdue"
          :note="due"
          :selected-id="selectedId"
          @select="select"
        />
        <StayList
          title="Arriving"
          empty="Nobody arrives today."
          :stays="day.arriving"
          :note="done"
          :selected-id="selectedId"
          @select="select"
        />
        <StayList
          title="Leaving"
          empty="Nobody leaves today."
          :stays="day.leaving"
          :note="gone"
          :selected-id="selectedId"
          @select="select"
        />
      </div>
      <ReservationDetails v-if="selected" :stay="selected" @close="selectedId = null" />
    </div>
  </main>
</template>
