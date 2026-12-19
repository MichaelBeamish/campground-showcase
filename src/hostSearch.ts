/** Finding reservations and guests on the host's lists. */
import type { Reservation } from '../shared/reservation'

/** What the host calls each status, in the order the list shows them. */
export const STATUS_LABELS: Record<Reservation['status'], string> = {
  'checked-in': 'Here now',
  booked: 'Coming',
  'checked-out': 'Left',
  cancelled: 'Cancelled',
}
const ORDER = Object.keys(STATUS_LABELS)

/** Every word must appear somewhere. A number also matches a phone number written with brackets and dashes. */
function matches(search: string, fields: string[]): boolean {
  const text = fields.join(' ').toLowerCase()
  const digits = text.replace(/\D/g, '')
  return search
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => {
      const number = word.replace(/[()\-.]/g, '')
      return text.includes(word) || (/^\d{3,}$/.test(number) && digits.includes(number))
    })
}

/** Who is here comes first, then who is coming soonest, then who left last. */
export function findStays(
  stays: Reservation[],
  search: string,
  status: Reservation['status'] | null,
): Reservation[] {
  return stays
    .filter((stay) => !status || stay.status === status)
    .filter((stay) => matches(search, [stay.guestName, stay.siteId, stay.code]))
    .sort((a, b) => {
      const group = ORDER.indexOf(a.status) - ORDER.indexOf(b.status)
      const date = a.arrive.localeCompare(b.arrive)
      return group || (a.status === 'checked-out' ? -date : date)
    })
}

export type Guest = Pick<Reservation, 'email' | 'phone' | 'city' | 'camperLength' | 'notes'> & {
  name: string
  stays: Reservation[]
}

/**
 * Everyone who has booked. Each booking keeps the details as they were typed, so one person can have several sets:
 * the same email means the same guest, and their latest stay has the details to use.
 */
export function listGuests(stays: Reservation[]): Guest[] {
  const byEmail = new Map<string, Reservation[]>()
  for (const stay of [...stays].sort((a, b) => b.arrive.localeCompare(a.arrive))) {
    const email = stay.email.toLowerCase()
    byEmail.set(email, [...(byEmail.get(email) ?? []), stay])
  }
  return [...byEmail.values()]
    .map((own) => {
      const { guestName, email, phone, city, camperLength } = own[0]!
      const notes = own.find((stay) => stay.notes)?.notes ?? ''
      return { name: guestName, email, phone, city, camperLength, notes, stays: own }
    })
    .sort((a, b) => a.name.localeCompare(b.name))
}

export function findGuests(guests: Guest[], search: string): Guest[] {
  return guests.filter((guest) => matches(search, [guest.name, guest.email, guest.phone]))
}
