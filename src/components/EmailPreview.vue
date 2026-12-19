<script setup lang="ts">
import { CAMPGROUND } from '../../campground/details'
import type { Confirmation } from '../../shared/booking'
import { formatDay } from '../../shared/dates'

defineProps<{ booking: Confirmation }>()
</script>

<template>
  <article class="card overflow-hidden" aria-label="Email preview">
    <dl class="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 border-b border-line bg-page p-4 text-sm">
      <dt class="text-ink-soft">From</dt>
      <dd class="break-words">{{ CAMPGROUND.name }} ({{ CAMPGROUND.email }})</dd>
      <dt class="text-ink-soft">To</dt>
      <dd class="min-w-0 break-words">{{ booking.guest.email }}</dd>
      <dt class="text-ink-soft">Subject</dt>
      <dd class="font-semibold">You're booked! Confirmation {{ booking.code }}</dd>
    </dl>
    <div class="space-y-4 p-4">
      <p>Hi {{ booking.guest.name }},</p>
      <p>Thank you for booking with us. We look forward to seeing you.</p>
      <ul class="space-y-2">
        <li v-for="stay in booking.stays" :key="stay.siteId + stay.arrive">
          <strong>Site {{ stay.siteId }}</strong
          >, {{ formatDay(stay.arrive) }} to {{ formatDay(stay.depart) }}: ${{ stay.total }}
        </li>
      </ul>
      <p>
        <strong>Total: ${{ booking.total }}</strong>
      </p>
      <p>
        Check-in is from {{ CAMPGROUND.checkIn }} and check-out is by {{ CAMPGROUND.checkOut }}.
        We're at {{ CAMPGROUND.address }}. {{ CAMPGROUND.directions }}
      </p>
      <p>Need to change something? Call us at {{ CAMPGROUND.phone }}.</p>
      <p>{{ CAMPGROUND.name }}</p>
    </div>
  </article>
</template>
