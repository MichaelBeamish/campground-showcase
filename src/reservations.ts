/** The host's reservations, loaded once when the host side opens and shared by its pages. */
import { ref } from 'vue'
import { CAMPGROUND } from '../campground/details'
import { dateIn } from '../shared/dates'
import type { Action, Reservation } from '../shared/reservation'
import { changeReservation, getReservations } from './api'

export const reservations = ref<Reservation[]>([])
export const today = ref(dateIn(CAMPGROUND.timeZone))

export async function loadReservations() {
  reservations.value = await getReservations()
  today.value = dateIn(CAMPGROUND.timeZone)
}

/** Checks a guest in or out, or cancels, and updates every host page at once. */
export async function act(id: string, action: Action) {
  const change = await changeReservation(id, action)
  reservations.value = reservations.value.map((stay) =>
    stay.id === id ? { ...stay, ...change } : stay,
  )
}
