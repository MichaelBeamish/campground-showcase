<script setup lang="ts">
import { computed, ref } from 'vue'
import { formatDay } from '../../shared/dates'
import ReservationDetails from '../components/ReservationDetails.vue'
import { findGuests, listGuests, STATUS_LABELS } from '../hostSearch'
import { reservations } from '../reservations'

const search = ref('')
const guests = computed(() => listGuests(reservations.value))
const found = computed(() => findGuests(guests.value, search.value))

/** Opened from the guest's stays. Closing it goes back to the guest. */
const stayId = ref<string | null>(null)
const stay = computed(() => reservations.value.find((stay) => stay.id === stayId.value))

const email = ref<string | null>(null)
const guest = computed(() => guests.value.find((guest) => guest.email === email.value))
function select(next: string | null) {
  stayId.value = null
  email.value = next === email.value ? null : next
}

const count = (stays: number) => `${stays} ${stays === 1 ? 'stay' : 'stays'}`
</script>

<template>
  <main class="page py-6" :class="guest ? 'max-lg:pb-112' : ''">
    <h1 class="text-3xl font-bold">Guests</h1>
    <label class="mt-4 block max-w-xl text-sm font-semibold">
      Search by name, email or phone
      <input v-model="search" type="search" class="field mt-1" />
    </label>
    <div
      class="mt-4 grid items-start gap-5"
      :class="guest ? 'lg:grid-cols-[minmax(0,1fr)_22rem]' : ''"
    >
      <section class="card p-4">
        <h2 class="text-xl font-bold">
          Found <span class="text-ink-soft">{{ found.length }}</span>
        </h2>
        <p v-if="!found.length" class="mt-2 text-ink-soft">No guests match. Try fewer letters.</p>
        <ul class="mt-2 grid gap-x-6" :class="guest ? '' : 'lg:grid-cols-2'">
          <li v-for="person in found" :key="person.email" class="border-b border-line">
            <button
              type="button"
              class="flex min-h-14 w-full items-center justify-between gap-3 rounded-control px-2 py-2 text-left"
              :class="person.email === email ? 'bg-accent text-on-accent' : 'hover:bg-page'"
              :aria-pressed="person.email === email"
              @click="select(person.email)"
            >
              <span class="min-w-0">
                <span class="block font-semibold break-words">{{ person.name }}</span>
                <span class="block text-sm break-words">{{ person.city }}</span>
              </span>
              <span class="shrink-0 text-sm">{{ count(person.stays.length) }}</span>
            </button>
          </li>
        </ul>
      </section>

      <ReservationDetails v-if="stay" :stay="stay" @close="stayId = null" />
      <section
        v-else-if="guest"
        class="card side-panel border-2 border-accent p-4"
        :aria-label="guest.name"
      >
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <h2 class="text-xl font-bold break-words">{{ guest.name }}</h2>
            <p class="text-ink-soft">{{ guest.city }}</p>
          </div>
          <button type="button" class="btn-quiet px-3!" @click="select(null)">Close</button>
        </div>
        <p class="mt-2 font-semibold break-words">
          <a
            :href="`tel:${guest.phone}`"
            class="flex min-h-9 items-center underline underline-offset-4"
            >{{ guest.phone }}</a
          >
          <a
            :href="`mailto:${guest.email}`"
            class="flex min-h-9 items-center underline underline-offset-4"
            >{{ guest.email }}</a
          >
        </p>
        <p class="mt-1">{{ guest.camperLength ? `${guest.camperLength} foot camper` : 'Tent' }}</p>
        <p v-if="guest.notes" class="mt-1">{{ guest.notes }}</p>
        <h3 class="mt-4 font-bold">{{ count(guest.stays.length) }}</h3>
        <ul class="mt-2 space-y-2">
          <li v-for="own in guest.stays" :key="own.id">
            <button
              type="button"
              class="w-full rounded-control border border-line bg-card px-3 py-2 text-left hover:bg-page"
              @click="stayId = own.id"
            >
              <span class="flex justify-between gap-3">
                <strong>Site {{ own.siteId }}</strong>
                <span class="text-sm text-ink-soft">{{ STATUS_LABELS[own.status] }}</span>
              </span>
              <span class="block text-sm"
                >{{ formatDay(own.arrive) }} to {{ formatDay(own.depart) }}</span
              >
            </button>
          </li>
        </ul>
      </section>
    </div>
  </main>
</template>
