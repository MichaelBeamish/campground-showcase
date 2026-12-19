<script setup lang="ts">
import { CAMPGROUND } from '../../campground/details'
import { IMAGES } from '../../campground/images'
import SitePicture from '../components/SitePicture.vue'
</script>

<template>
  <main class="page py-8">
    <h1 class="text-4xl font-extrabold">Contact</h1>
    <p class="mt-3 max-w-prose text-lg">Call or write, and a person will answer.</p>
    <div class="mt-8 grid items-start gap-5 md:grid-cols-2">
      <section class="card p-5">
        <h2 class="text-2xl font-bold">Reach us</h2>
        <dl class="mt-3 space-y-3">
          <div>
            <dt class="text-sm text-ink-soft">Phone</dt>
            <dd class="text-lg font-semibold">
              <a
                :href="`tel:${CAMPGROUND.phone}`"
                class="inline-flex min-h-11 items-center underline underline-offset-4"
                >{{ CAMPGROUND.phone }}</a
              >
            </dd>
          </div>
          <div>
            <dt class="text-sm text-ink-soft">Email</dt>
            <dd class="text-lg font-semibold break-words">
              <a
                :href="`mailto:${CAMPGROUND.email}`"
                class="inline-flex min-h-11 items-center underline underline-offset-4"
                >{{ CAMPGROUND.email }}</a
              >
            </dd>
          </div>
          <div>
            <dt class="text-sm text-ink-soft">Address</dt>
            <dd class="text-lg font-semibold">{{ CAMPGROUND.address }}</dd>
          </div>
          <div>
            <dt class="text-sm text-ink-soft">Arriving and leaving</dt>
            <dd class="text-lg font-semibold">
              Check-in from {{ CAMPGROUND.checkIn }}, check-out by {{ CAMPGROUND.checkOut }}
            </dd>
          </div>
        </dl>
      </section>
      <section class="card overflow-hidden">
        <SitePicture :picture="IMAGES.arrival" class="h-56" />
        <div class="p-5">
          <h2 class="text-2xl font-bold">Getting here</h2>
          <p class="mt-2">{{ CAMPGROUND.directions }}</p>
        </div>
      </section>
    </div>
  </main>
</template>
