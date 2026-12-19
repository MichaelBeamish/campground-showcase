<script setup lang="ts">
import { computed } from 'vue'
import { SITES } from '../../campground/areas'
import { formatDay, nightsBetween } from '../../shared/dates'
import type { Reservation } from '../../shared/reservation'
import { isOverdue } from '../hostDay'
import { today } from '../reservations'

const props = defineProps<{ stay: Reservation }>()
defineEmits<{ close: [] }>()

const STATUS = {
  booked: 'Booked',
  'checked-in': 'Checked in',
  'checked-out': 'Checked out',
  cancelled: 'Cancelled',
}
const site = computed(() => SITES.find((site) => site.id === props.stay.siteId))
const nights = computed(() => nightsBetween(props.stay.arrive, props.stay.depart))
const overdue = computed(() =>
  isOverdue(props.stay, today.value)
    ? props.stay.status === 'booked'
      ? `Was due ${formatDay(props.stay.arrive)}`
      : `Should have left ${formatDay(props.stay.depart)}`
    : null,
)
</script>

<template>
  <section
    class="card side-panel border-2 border-accent p-4"
    :aria-label="`Reservation ${stay.code}`"
  >
    <div class="flex items-start justify-between gap-3">
      <div class="min-w-0">
        <h2 class="text-xl font-bold break-words">{{ stay.guestName }}</h2>
        <p class="text-ink-soft">{{ STATUS[stay.status] }} · {{ stay.code }}</p>
      </div>
      <button type="button" class="btn-quiet px-3!" @click="$emit('close')">Close</button>
    </div>
    <p
      v-if="overdue"
      class="mt-3 rounded-control border-2 border-map-taken-edge bg-notice px-3 py-2 font-bold"
    >
      {{ overdue }}
    </p>
    <p class="mt-3">
      <strong>Site {{ stay.siteId }}</strong>
      <span class="text-ink-soft"> · {{ site?.areaName }}</span>
    </p>
    <p>
      {{ formatDay(stay.arrive) }} to {{ formatDay(stay.depart) }}, {{ nights }}
      {{ nights === 1 ? 'night' : 'nights' }}
    </p>
    <dl class="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
      <div>
        <dt class="text-ink-soft">Phone</dt>
        <dd>
          <a
            :href="`tel:${stay.phone}`"
            class="inline-flex min-h-8 items-center font-semibold underline underline-offset-4"
            >{{ stay.phone }}</a
          >
        </dd>
      </div>
      <div>
        <dt class="text-ink-soft">From</dt>
        <dd class="mt-1 font-semibold break-words">{{ stay.city }}</dd>
      </div>
      <div class="col-span-2">
        <dt class="text-ink-soft">Email</dt>
        <dd class="break-words">
          <a
            :href="`mailto:${stay.email}`"
            class="inline-flex min-h-8 items-center font-semibold underline underline-offset-4"
            >{{ stay.email }}</a
          >
        </dd>
      </div>
      <div>
        <dt class="text-ink-soft">Camper</dt>
        <dd class="font-semibold">
          {{ stay.camperLength ? `${stay.camperLength} feet` : 'Tent' }}
        </dd>
      </div>
      <div>
        <dt class="text-ink-soft">Total</dt>
        <dd class="font-semibold">${{ stay.total }}</dd>
      </div>
      <div v-if="stay.notes" class="col-span-2">
        <dt class="text-ink-soft">Notes</dt>
        <dd class="font-semibold">{{ stay.notes }}</dd>
      </div>
    </dl>
  </section>
</template>
