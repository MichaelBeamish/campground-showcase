<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import { SITES } from '../../campground/areas'
import type { Site } from '../../shared/sites'
import { countFilters, filterChoices, NO_FILTERS, toggle, type Filters } from '../filters'

const props = defineProps<{
  filters: Filters
  /** Sites that pass everything except the filters, so the counts tell the truth. */
  candidates: Site[]
}>()
const emit = defineEmits<{ change: [filters: Filters] }>()

const groups = computed(() => filterChoices(SITES, props.candidates, props.filters))
const count = computed(() => countFilters(props.filters))
const rates = [...new Set(SITES.map((site) => site.rate))].sort((a, b) => a - b)

/** Narrow screens tuck the filters away, unless the guest arrives with some on, as from the home page's area cards. */
const open = ref(countFilters(props.filters) > 0)
const panelId = useId()

function setMaxRate(event: Event) {
  const value = (event.target as HTMLSelectElement).value
  emit('change', { ...props.filters, maxRate: value ? Number(value) : null })
}
</script>

<template>
  <div>
    <button
      type="button"
      class="btn-quiet w-full lg:hidden"
      :aria-expanded="open"
      :aria-controls="panelId"
      @click="open = !open"
    >
      {{ open ? 'Hide filters' : 'Filters' }}{{ count ? ` (${count} on)` : '' }}
    </button>
    <div
      :id="panelId"
      class="flex-wrap items-end gap-x-6 gap-y-3 max-lg:mt-3 lg:flex"
      :class="open ? 'flex' : 'hidden'"
    >
      <fieldset v-for="group in groups" :key="group.id">
        <legend class="text-sm font-semibold">{{ group.label }}</legend>
        <div class="mt-1 flex flex-wrap gap-1.5">
          <button
            v-for="choice in group.choices"
            :key="choice.value"
            type="button"
            class="min-h-10 rounded-full border px-3 text-sm font-medium first-letter:uppercase"
            :class="
              choice.on
                ? 'border-primary bg-primary text-on-primary'
                : choice.count
                  ? 'border-line bg-card hover:border-primary'
                  : 'border-line bg-page text-ink-soft'
            "
            :aria-pressed="choice.on"
            :aria-label="`${choice.value}, ${choice.count} ${choice.count === 1 ? 'site' : 'sites'}`"
            @click="emit('change', toggle(filters, group.id, choice.value))"
          >
            {{ choice.value }} <span class="opacity-75">{{ choice.count }}</span>
          </button>
        </div>
      </fieldset>
      <label class="text-sm font-semibold">
        Price a night
        <select
          class="field mt-1 min-h-10 font-medium"
          :value="filters.maxRate ?? ''"
          @change="setMaxRate"
        >
          <option value="">Any price</option>
          <option v-for="rate in rates" :key="rate" :value="rate">Up to ${{ rate }}</option>
        </select>
      </label>
      <button
        v-if="count"
        type="button"
        class="min-h-10 px-1 text-sm font-semibold underline underline-offset-4"
        @click="emit('change', NO_FILTERS)"
      >
        Clear filters
      </button>
    </div>
  </div>
</template>
