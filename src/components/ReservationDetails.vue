<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { SITES } from '../../campground/areas'
import { formatDay, nightsBetween } from '../../shared/dates'
import { actionsFor, type Action, type Reservation } from '../../shared/reservation'
import { ApiError } from '../api'
import { isOverdue } from '../hostDay'
import { STATUS_LABELS } from '../hostSearch'
import { act, loadReservations, today } from '../reservations'

const props = defineProps<{ stay: Reservation }>()
defineEmits<{ close: [] }>()

const site = computed(() => SITES.find((site) => site.id === props.stay.siteId))
const nights = computed(() => nightsBetween(props.stay.arrive, props.stay.depart))
const overdue = computed(() =>
  isOverdue(props.stay, today.value)
    ? props.stay.status === 'booked'
      ? `Was due ${formatDay(props.stay.arrive)}`
      : `Should have left ${formatDay(props.stay.depart)}`
    : null,
)

const LABELS: Record<Action, string> = {
  'check-in': 'Check in',
  'check-out': 'Check out',
  cancel: 'Cancel reservation',
}
const actions = computed(() => actionsFor(props.stay, today.value))
const leavesEarly = computed(
  () => props.stay.status === 'checked-in' && props.stay.depart > today.value,
)

const asking = ref(false)
const busy = ref(false)
const error = ref('')
watch(
  () => props.stay.id,
  () => {
    asking.value = false
    error.value = ''
  },
)

async function run(action: Action) {
  // Cancelling can't be undone, so ask first.
  if (action === 'cancel' && !asking.value) {
    asking.value = true
    return
  }
  busy.value = true
  error.value = ''
  try {
    await act(props.stay.id, action)
    asking.value = false
  } catch (reason) {
    console.error(reason)
    error.value = "That didn't work. Please try again."
    // Changed in another tab (409), or gone because this demo copy ran out and a new one was made (404).
    if (reason instanceof ApiError && (reason.status === 409 || reason.status === 404)) {
      asking.value = false
      error.value = 'This reservation was changed somewhere else. Here is the latest.'
      await loadReservations().catch(console.error)
    }
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section
    class="card side-panel border-2 border-accent p-4"
    :aria-label="`Reservation ${stay.code}`"
  >
    <div class="flex items-start justify-between gap-3">
      <div class="min-w-0">
        <h2 class="text-xl font-bold break-words">{{ stay.guestName }}</h2>
        <p class="text-ink-soft">{{ STATUS_LABELS[stay.status] }} · {{ stay.code }}</p>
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
    <div v-if="actions.length" class="mt-4">
      <div v-if="asking" role="group" aria-label="Confirm cancelling">
        <p class="font-semibold">Cancel this reservation? This can't be undone.</p>
        <div class="mt-2 flex flex-wrap gap-2">
          <button type="button" class="btn-danger grow" :disabled="busy" @click="run('cancel')">
            Yes, cancel it
          </button>
          <button type="button" class="btn-quiet grow" :disabled="busy" @click="asking = false">
            Keep it
          </button>
        </div>
      </div>
      <div v-else class="flex flex-wrap gap-2">
        <button
          v-for="action in actions"
          :key="action"
          type="button"
          class="grow"
          :class="action === 'cancel' ? 'btn-quiet' : 'btn-primary'"
          :disabled="busy"
          @click="run(action)"
        >
          {{ LABELS[action] }}
        </button>
      </div>
      <p v-if="leavesEarly" class="mt-2 text-sm text-ink-soft">
        Checking out early frees the nights that are left. The total stays the same.
      </p>
    </div>
    <p v-if="error" role="alert" class="mt-3 font-semibold">{{ error }}</p>
  </section>
</template>
