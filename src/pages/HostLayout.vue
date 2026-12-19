<script setup lang="ts">
import { onMounted, ref } from 'vue'
import HostHeader from '../components/HostHeader.vue'
import { loadReservations } from '../reservations'

// Loads every time the host side opens, so a booking just made as a guest is there.
const loading = ref<'busy' | 'ready' | 'failed'>('busy')
async function load() {
  loading.value = 'busy'
  try {
    await loadReservations()
    loading.value = 'ready'
  } catch (error) {
    console.error(error)
    loading.value = 'failed'
  }
}
onMounted(load)
</script>

<template>
  <div>
    <HostHeader />
    <RouterView v-if="loading === 'ready'" />
    <main v-else class="page py-6">
      <p v-if="loading === 'busy'" role="status">Loading reservations…</p>
      <div v-else class="card p-6" role="alert">
        <p class="font-semibold">We couldn't load the reservations.</p>
        <button type="button" class="btn-accent mt-3" @click="load">Try again</button>
      </div>
    </main>
  </div>
</template>
