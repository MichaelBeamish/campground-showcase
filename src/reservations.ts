/** The host's reservations, loaded once when the host side opens and shared by its pages. */
import { ref } from 'vue'
import { CAMPGROUND } from '../campground/details'
import { dateIn } from '../shared/dates'
import type { Reservation } from '../shared/reservation'
import { getReservations } from './api'

export const reservations = ref<Reservation[]>([])
export const today = ref(dateIn(CAMPGROUND.timeZone))

export async function loadReservations() {
  reservations.value = await getReservations()
  today.value = dateIn(CAMPGROUND.timeZone)
}
