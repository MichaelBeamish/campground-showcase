<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { SITES } from '../../campground/areas'
import { CAMPGROUND } from '../../campground/details'
import { isOpen, type Stay } from '../../shared/availability'
import { datesProblem, stayTotal } from '../../shared/booking'
import { dateIn, formatDay, nightsBetween } from '../../shared/dates'
import { fitsCamper } from '../../shared/sites'
import { ApiError, bookStays, getBookedStays } from '../api'
import { cart, removeFromCart, type CartItem } from '../cart'
import PaymentCard from '../components/PaymentCard.vue'
import { writeSearch } from '../search'

/** Fills in the form, so someone trying the demo can book in one click. */
const SAMPLE = {
  name: 'Jamie Rivers',
  email: 'jamie@example.com',
  phone: '(555) 555-0123',
  city: 'Toledo, OH',
  camperLength: 24,
}

const router = useRouter()
const today = dateIn(CAMPGROUND.timeZone)

const searchedLength = Math.max(0, ...cart.value.map((item) => item.length ?? 0))
const form = reactive({
  ...SAMPLE,
  camperLength: (searchedLength || SAMPLE.camperLength) as number | '',
})

/** Nights other guests have. Only to warn early: the API decides when the guest books. */
const taken = ref<Stay[]>([])
async function checkTaken() {
  taken.value = await getBookedStays()
}
onMounted(() => checkTaken().catch(console.error))

const lines = computed(() =>
  cart.value.flatMap((item) => {
    const site = SITES.find((site) => site.id === item.siteId)
    if (!site) return [] // a site that no longer exists
    const problem =
      datesProblem(item, today) ??
      (isOpen(taken.value, site.id, item.arrive, item.depart)
        ? site.maxLength !== undefined && !fitsCamper(site, form.camperLength || null)
          ? `Only fits campers up to ${site.maxLength} feet`
          : null
        : 'Someone else has booked this site for these dates')
    const nights = nightsBetween(item.arrive, item.depart)
    return [{ item, site, nights, price: stayTotal(site, item), problem }]
  }),
)
const total = computed(() => lines.value.reduce((sum, line) => sum + line.price, 0))
const problems = computed(() => lines.value.filter((line) => line.problem).length)
const takesCamper = computed(() => lines.value.some((line) => line.site.maxLength !== undefined))

const otherDates = (item: CartItem) => ({
  path: '/sites',
  query: { ...writeSearch(item), view: 'calendar' },
})

const busy = ref(false)
const error = ref('')

async function book() {
  if (busy.value || problems.value) return
  busy.value = true
  error.value = ''
  try {
    // Load the next page before booking. If that failed afterwards, the guest would be booked but told otherwise.
    await import('./GuestBooked.vue')
    const booking = await bookStays(
      { ...form, camperLength: takesCamper.value ? form.camperLength || null : null },
      lines.value.map((line) => line.item),
    )
    // The browser keeps `state` with the page, so the confirmation survives a reload without a public link to it.
    await router.push({ path: '/booked', state: { booking: JSON.stringify(booking) } })
    cart.value = []
  } catch (reason) {
    console.error(reason)
    error.value = await explain(reason)
  } finally {
    busy.value = false
  }
}

async function explain(reason: unknown): Promise<string> {
  if (reason instanceof ApiError && reason.status === 409) {
    await checkTaken().catch(console.error)
    return 'Someone just booked one of your sites, so we have not booked anything yet. Remove that site or pick other dates, then try again.'
  }
  if (reason instanceof ApiError && reason.message) return reason.message
  return "We couldn't finish your booking. Please try again."
}
</script>

<template>
  <main class="page py-6">
    <h1 class="text-3xl font-bold">Your cart</h1>

    <div v-if="!lines.length" class="card mt-4 p-6">
      <p class="text-lg font-semibold">Your cart is empty.</p>
      <RouterLink to="/sites" class="btn-accent mt-3">Find a site</RouterLink>
    </div>

    <form
      v-else
      class="mt-4 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]"
      @submit.prevent="book"
    >
      <section class="card p-4 sm:p-5 lg:sticky lg:top-4 lg:order-last" aria-labelledby="stays">
        <h2 id="stays" class="text-xl font-bold">
          {{ lines.length }} {{ lines.length === 1 ? 'stay' : 'stays' }}
        </h2>
        <ul class="mt-2 divide-y divide-line">
          <li
            v-for="{ item, site, nights, price, problem } in lines"
            :key="site.id + item.arrive"
            class="py-3"
          >
            <div class="flex justify-between gap-3">
              <p>
                <strong>Site {{ site.id }}</strong>
                <span class="text-ink-soft"> · {{ site.areaName }}</span>
              </p>
              <strong>${{ price }}</strong>
            </div>
            <p class="text-sm">{{ formatDay(item.arrive) }} to {{ formatDay(item.depart) }}</p>
            <p class="text-sm text-ink-soft">
              {{ nights }} {{ nights === 1 ? 'night' : 'nights' }} at ${{ site.rate }}
            </p>
            <p
              v-if="problem"
              class="mt-2 rounded-control border-2 border-map-taken-edge bg-notice px-3 py-2 text-sm font-semibold"
            >
              {{ problem }}
            </p>
            <div class="flex gap-5 text-sm font-semibold">
              <button
                type="button"
                class="min-h-10 underline underline-offset-4"
                :aria-label="`Remove site ${site.id}`"
                @click="removeFromCart(item)"
              >
                Remove
              </button>
              <RouterLink
                v-if="problem"
                :to="otherDates(item)"
                class="flex min-h-10 items-center underline underline-offset-4"
              >
                See available dates
              </RouterLink>
            </div>
          </li>
        </ul>
        <p class="flex justify-between border-t border-line pt-3 text-xl font-bold">
          <span>Total</span> <span>${{ total }}</span>
        </p>
        <RouterLink
          to="/sites"
          class="mt-1 inline-flex min-h-10 items-center text-sm font-semibold underline underline-offset-4"
        >
          Add another site
        </RouterLink>
      </section>

      <div class="space-y-6">
        <section class="card p-4 sm:p-5" aria-labelledby="details">
          <h2 id="details" class="text-xl font-bold">Your details</h2>
          <p class="mt-1 text-sm text-ink-soft">
            Filled in with a made-up guest. Change anything you like: it only shows up in your own
            copy of this demo.
          </p>
          <div class="mt-4 grid gap-3 sm:grid-cols-2">
            <label class="text-sm font-semibold">
              Name
              <input
                v-model="form.name"
                required
                maxlength="100"
                autocomplete="name"
                class="field mt-1"
              />
            </label>
            <label class="text-sm font-semibold">
              Email
              <input
                v-model="form.email"
                type="email"
                required
                maxlength="100"
                autocomplete="email"
                class="field mt-1"
              />
            </label>
            <label class="text-sm font-semibold">
              Phone
              <input
                v-model="form.phone"
                type="tel"
                required
                maxlength="100"
                autocomplete="tel"
                class="field mt-1"
              />
            </label>
            <label class="text-sm font-semibold">
              City and state
              <input v-model="form.city" required maxlength="100" class="field mt-1" />
            </label>
            <label v-if="takesCamper" class="text-sm font-semibold">
              Camper length (feet)
              <input
                v-model.number="form.camperLength"
                type="number"
                inputmode="numeric"
                required
                min="1"
                max="99"
                class="field mt-1"
              />
            </label>
          </div>
        </section>

        <PaymentCard />

        <p
          v-if="error"
          role="alert"
          class="rounded-control border-2 border-map-taken-edge bg-notice p-3 font-semibold"
        >
          {{ error }}
        </p>
        <button
          type="submit"
          class="btn-accent w-full text-lg"
          :class="busy || problems ? 'opacity-60' : ''"
          :disabled="busy || problems > 0"
        >
          {{ busy ? 'Booking…' : `Book now, $${total}` }}
        </button>
        <p v-if="problems" class="text-center text-sm font-semibold">
          Fix the {{ problems === 1 ? 'stay' : 'stays' }} marked in your cart to continue.
        </p>
      </div>
    </form>
  </main>
</template>
