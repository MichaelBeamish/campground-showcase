<script setup lang="ts">
import { useRouter } from 'vue-router'
import { CAMPGROUND } from '../../campground/details'
import type { Confirmation } from '../../shared/booking'
import { formatDay, nightsBetween } from '../../shared/dates'
import EmailPreview from '../components/EmailPreview.vue'

// The cart page leaves the booking with this page's history entry. Without one there is nothing to show.
const saved: unknown = window.history.state?.booking
const booking = typeof saved === 'string' ? (JSON.parse(saved) as Confirmation) : null
if (!booking) void useRouter().replace('/')
</script>

<template>
  <main v-if="booking" class="page grid items-start gap-8 py-8 lg:grid-cols-2">
    <section>
      <h1 class="text-3xl font-bold">You're booked!</h1>
      <p class="mt-2">Thank you, {{ booking.guest.name }}. Your confirmation number is</p>
      <p class="mt-1 font-display text-4xl font-extrabold tracking-wider text-primary">
        {{ booking.code }}
      </p>
      <ul class="card mt-5 divide-y divide-line px-4">
        <li
          v-for="stay in booking.stays"
          :key="stay.siteId + stay.arrive"
          class="flex justify-between gap-3 py-3"
        >
          <div>
            <strong>Site {{ stay.siteId }}</strong>
            <p class="text-sm">
              {{ formatDay(stay.arrive) }} to {{ formatDay(stay.depart) }} ·
              {{ nightsBetween(stay.arrive, stay.depart) }}
              {{ nightsBetween(stay.arrive, stay.depart) === 1 ? 'night' : 'nights' }}
            </p>
          </div>
          <strong>${{ stay.total }}</strong>
        </li>
        <li class="flex justify-between py-3 text-xl font-bold">
          <span>Total</span> <span>${{ booking.total }}</span>
        </li>
      </ul>
      <p class="mt-4 text-ink-soft">
        Check-in from {{ CAMPGROUND.checkIn }}, check-out by {{ CAMPGROUND.checkOut }}.
      </p>
      <RouterLink to="/sites" class="btn-primary mt-5">Back to the map</RouterLink>
    </section>
    <section>
      <h2 class="text-xl font-bold">The email your guest would get</h2>
      <p class="mt-1 mb-3 text-ink-soft">This demo shows it here and doesn't send it.</p>
      <EmailPreview :booking="booking" />
    </section>
  </main>
</template>
