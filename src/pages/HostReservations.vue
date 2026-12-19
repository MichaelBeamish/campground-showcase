<script setup lang="ts">
import { computed, ref } from 'vue'
import { formatDay } from '../../shared/dates'
import type { Reservation } from '../../shared/reservation'
import ReservationDetails from '../components/ReservationDetails.vue'
import StayList from '../components/StayList.vue'
import { findStays, STATUS_LABELS } from '../hostSearch'
import { reservations } from '../reservations'

type Status = Reservation['status']

const search = ref('')
const status = ref<Status | null>(null)
const found = computed(() => findStays(reservations.value, search.value, status.value))

const choices = computed(() => [
  { id: null, label: 'All', count: findStays(reservations.value, search.value, null).length },
  ...(Object.keys(STATUS_LABELS) as Status[]).map((id) => ({
    id,
    label: STATUS_LABELS[id],
    count: findStays(reservations.value, search.value, id).length,
  })),
])

const note = (stay: Reservation) => `${formatDay(stay.arrive)} to ${formatDay(stay.depart)}`

const selectedId = ref<string | null>(null)
const selected = computed(() => reservations.value.find((stay) => stay.id === selectedId.value))
const select = (id: string) => (selectedId.value = id === selectedId.value ? null : id)
</script>

<template>
  <main class="page py-6" :class="selected ? 'max-lg:pb-112' : ''">
    <h1 class="text-3xl font-bold">Reservations</h1>
    <label class="mt-4 block max-w-xl text-sm font-semibold">
      Search by guest, site or confirmation number
      <input v-model="search" type="search" class="field mt-1" />
    </label>
    <div class="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Status">
      <button
        v-for="choice in choices"
        :key="choice.label"
        type="button"
        class="min-h-10 rounded-full border px-3 text-sm font-medium"
        :class="
          choice.id === status
            ? 'border-primary bg-primary text-on-primary'
            : 'border-line bg-card hover:border-primary'
        "
        :aria-pressed="choice.id === status"
        @click="status = choice.id"
      >
        {{ choice.label }} <span class="opacity-75">{{ choice.count }}</span>
      </button>
    </div>
    <div
      class="mt-4 grid items-start gap-5"
      :class="selected ? 'lg:grid-cols-[minmax(0,1fr)_22rem]' : ''"
    >
      <StayList
        title="Found"
        empty="No reservations match. Try fewer letters or another status."
        :stays="found"
        :note="note"
        show-status
        :selected-id="selectedId"
        @select="select"
      />
      <ReservationDetails v-if="selected" :stay="selected" @close="selectedId = null" />
    </div>
  </main>
</template>
