<script setup lang="ts">
import { nightsBetween } from '../../shared/dates'
import type { Reservation } from '../../shared/reservation'
import { STATUS_LABELS } from '../hostSearch'

defineProps<{
  title: string
  stays: Reservation[]
  /** Shown when the list is empty. */
  empty: string
  selectedId: string | null
  /** A short extra note for each stay, such as when it was due. */
  note?: (stay: Reservation) => string
  showStatus?: boolean
}>()
defineEmits<{ select: [id: string] }>()

const nights = (stay: Reservation) => nightsBetween(stay.arrive, stay.depart)
</script>

<template>
  <section class="card p-4">
    <h2 class="text-xl font-bold">
      {{ title }} <span class="text-ink-soft">{{ stays.length }}</span>
    </h2>
    <p v-if="!stays.length" class="mt-2 text-ink-soft">{{ empty }}</p>
    <ul class="mt-2 divide-y divide-line">
      <li v-for="stay in stays" :key="stay.id" class="flex items-center gap-x-3">
        <button
          type="button"
          class="flex min-h-14 min-w-0 grow items-center gap-3 rounded-control px-2 py-2 text-left"
          :class="stay.id === selectedId ? 'bg-accent text-on-accent' : 'hover:bg-page'"
          :aria-pressed="stay.id === selectedId"
          @click="$emit('select', stay.id)"
        >
          <strong class="w-10 shrink-0 text-lg">{{ stay.siteId }}</strong>
          <span class="min-w-0">
            <span class="block font-semibold break-words">{{ stay.guestName }}</span>
            <span class="block text-sm" :class="stay.id === selectedId ? '' : 'text-ink-soft'">
              <template v-if="showStatus">{{ STATUS_LABELS[stay.status] }} · </template>
              {{ nights(stay) }} {{ nights(stay) === 1 ? 'night' : 'nights' }} ·
              {{ stay.camperLength ? `${stay.camperLength} ft camper` : 'tent' }}
            </span>
            <span v-if="note?.(stay)" class="block text-sm font-semibold">{{ note(stay) }}</span>
          </span>
        </button>
        <a
          :href="`tel:${stay.phone}`"
          class="flex min-h-11 min-w-6 items-center text-sm font-semibold whitespace-nowrap underline underline-offset-4"
          :aria-label="`Call ${stay.guestName}, ${stay.phone}`"
        >
          <span class="sm:hidden">Call</span>
          <span class="max-sm:hidden">{{ stay.phone }}</span>
        </a>
      </li>
    </ul>
  </section>
</template>
