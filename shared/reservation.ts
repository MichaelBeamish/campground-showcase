/** A reservation as the host sees it, with the guest's details. Guests only ever get `Stay` (availability.ts). */
import type { Stay } from './availability'
import { addDays } from './dates'

export type Reservation = Stay & {
  id: string
  code: string
  status: 'booked' | 'checked-in' | 'checked-out' | 'cancelled'
  total: number
  guestId: string
  guestName: string
  email: string
  phone: string
  city: string
  camperLength: number | null
  notes: string
}

export type Action = 'check-in' | 'check-out' | 'cancel'

/** What the host can do with a reservation today. The host pages show these, and the API allows nothing else. */
export function actionsFor(
  stay: Pick<Reservation, 'status' | 'arrive' | 'depart'>,
  today: string,
): Action[] {
  if (stay.status === 'checked-in') return ['check-out']
  if (stay.status !== 'booked') return []
  return stay.arrive <= today && today < stay.depart ? ['check-in', 'cancel'] : ['cancel']
}

/** How an action changes a reservation. Leaving early frees the nights that are left, but never the first one. */
export function applyAction(
  stay: Pick<Reservation, 'arrive' | 'depart'>,
  action: Action,
  today: string,
): Pick<Reservation, 'status' | 'depart'> {
  if (action === 'check-in') return { status: 'checked-in', depart: stay.depart }
  if (action === 'cancel') return { status: 'cancelled', depart: stay.depart }
  const earliest = today > stay.arrive ? today : addDays(stay.arrive, 1)
  return { status: 'checked-out', depart: earliest < stay.depart ? earliest : stay.depart }
}
