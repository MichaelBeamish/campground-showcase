/** A reservation as the host sees it, with the guest's details. Guests only ever get `Stay` (availability.ts). */
import type { Stay } from './availability'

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
