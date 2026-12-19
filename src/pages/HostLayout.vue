<script setup lang="ts">
import { nextTick, onMounted, ref } from 'vue'
import HostHeader from '../components/HostHeader.vue'
import { loadReservations } from '../reservations'
import { focusPage } from '../router'

// Loads every time the host side opens, so a booking just made as a guest is there.
const loading = ref<'busy' | 'ready' | 'failed'>('busy')
const focusInPage = () => !!document.activeElement?.closest('main')
async function load() {
  let hadFocus = focusInPage()
  loading.value = 'busy'
  try {
    await loadReservations()
    hadFocus ||= focusInPage()
    loading.value = 'ready'
  } catch (error) {
    console.error(error)
    hadFocus ||= focusInPage()
    loading.value = 'failed'
  }
  // The message just made way for the page. Focus that was in it goes along, instead of getting lost.
  await nextTick()
  if (hadFocus) focusPage()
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
