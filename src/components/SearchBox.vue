<script setup lang="ts">
import { reactive, watch } from 'vue'
import { CAMPGROUND } from '../../campground/details'
import { addDays, dateIn } from '../../shared/dates'
import type { Search } from '../search'

const props = defineProps<{ search: Search; button: string }>()
const emit = defineEmits<{ search: [search: Search] }>()

const today = dateIn(CAMPGROUND.timeZone)
const form = reactive({ ...props.search, length: props.search.length ?? ('' as number | '') })

// The address can change under the form, for example with the Back button. Watching the values, not the object,
// keeps what the guest has typed when only a filter or the view changes.
watch([() => props.search.arrive, () => props.search.depart, () => props.search.length], () =>
  Object.assign(form, props.search, { length: props.search.length ?? '' }),
)
// Moving the arrival past the departure pushes the departure along.
watch(
  () => form.arrive,
  (arrive) => {
    if (arrive && form.depart <= arrive) form.depart = addDays(arrive, 1)
  },
)

function submit() {
  emit('search', { arrive: form.arrive, depart: form.depart, length: form.length || null })
}
</script>

<template>
  <form class="card grid grid-cols-2 items-end gap-3 p-4 lg:grid-cols-4" @submit.prevent="submit">
    <label class="text-sm font-semibold">
      Arrive
      <input v-model="form.arrive" type="date" required :min="today" class="field mt-1" />
    </label>
    <label class="text-sm font-semibold">
      Depart
      <input
        v-model="form.depart"
        type="date"
        required
        :min="addDays(form.arrive || today, 1)"
        class="field mt-1"
      />
    </label>
    <label class="text-sm font-semibold">
      Camper length (feet)
      <input
        v-model.number="form.length"
        type="number"
        inputmode="numeric"
        min="1"
        max="100"
        step="1"
        placeholder="Blank for a tent"
        class="field mt-1"
      />
    </label>
    <button type="submit" class="btn-accent">{{ button }}</button>
  </form>
</template>
