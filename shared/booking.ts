/** The rules for a booking. The website uses them to help the guest; the API uses them to decide. */
import type { Stay } from './availability'
import { isOpen } from './availability'
import { addDays, isDate, nightsBetween } from './dates'
import type { Site } from './sites'

export const BOOKING = {
  maxStays: 10,
  maxNights: 30,
  /** How far ahead guests can arrive. */
  maxDaysAhead: 365,
}

/** Who is booking. There is no card here, on purpose: card details never leave the browser. */
export type Contact = {
  name: string
  email: string
  phone: string
  city: string
  /** In feet; null when no site in the booking takes a camper. */
  camperLength: number | null
}

export type PricedStay = Stay & { total: number }
/** What the API answers once the sites are booked. */
export type Confirmation = { code: string; total: number; guest: Contact; stays: PricedStay[] }

export function stayTotal(site: Pick<Site, 'rate'>, stay: Pick<Stay, 'arrive' | 'depart'>): number {
  return site.rate * nightsBetween(stay.arrive, stay.depart)
}

/** Why these dates can't be booked by anyone, or null if they can. */
export function datesProblem(stay: Pick<Stay, 'arrive' | 'depart'>, today: string): string | null {
  const { arrive, depart } = stay
  if (arrive < today) return 'This arrival date has passed'
  if (depart <= arrive) return 'The departure must be after the arrival'
  if (nightsBetween(arrive, depart) > BOOKING.maxNights) {
    return `Stays can be up to ${BOOKING.maxNights} nights`
  }
  if (arrive > addDays(today, BOOKING.maxDaysAhead)) return 'Too far ahead to book online'
  return null
}

type Checked = { ok: true; guest: Contact; stays: PricedStay[] } | { ok: false; message: string }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MAX_TEXT = 100

/**
 * Checks a booking request that could contain anything. Prices come from the sites, never from the request.
 * Whether the sites are still free is not checked here: only the database can be sure of that.
 */
export function checkBooking(input: unknown, sites: Site[], today: string): Checked {
  const no = (message: string): Checked => ({ ok: false, message })
  const body = fields(input)
  const person = fields(body.guest)
  const text = (value: unknown) =>
    typeof value === 'string' && value.length <= MAX_TEXT ? value.trim() : ''

  const guest = {
    name: text(person.name),
    email: text(person.email),
    phone: text(person.phone),
    city: text(person.city),
  }
  if (!guest.name || !guest.phone || !guest.city) return no('Please fill in all of your details.')
  if (!EMAIL.test(guest.email)) return no('Please check your email address.')

  if (!Array.isArray(body.stays) || !body.stays.length) return no('Your cart is empty.')
  if (body.stays.length > BOOKING.maxStays) {
    return no(`Please book up to ${BOOKING.maxStays} stays at a time.`)
  }

  const length = person.camperLength
  const camperLength =
    typeof length === 'number' && Number.isInteger(length) && length > 0 && length < 100
      ? length
      : null

  const stays: PricedStay[] = []
  let takesCamper = false
  for (const item of body.stays) {
    const { siteId, arrive, depart } = fields(item)
    const site = sites.find((site) => site.id === siteId)
    if (!site) return no('One of these sites does not exist.')
    if (typeof arrive !== 'string' || typeof depart !== 'string')
      return no('Please check your dates.')
    if (!isDate(arrive) || !isDate(depart)) return no('Please check your dates.')

    const problem = datesProblem({ arrive, depart }, today)
    if (problem) return no(`Site ${site.id}: ${problem}.`)
    if (site.maxLength !== undefined) {
      takesCamper = true
      if (camperLength === null) return no('Please enter the length of your camper.')
      if (camperLength > site.maxLength) {
        return no(`Site ${site.id} only fits campers up to ${site.maxLength} feet.`)
      }
    }
    if (!isOpen(stays, site.id, arrive, depart)) {
      return no(`Site ${site.id} is in your cart twice for the same night.`)
    }
    stays.push({ siteId: site.id, arrive, depart, total: stayTotal(site, { arrive, depart }) })
  }
  return { ok: true, guest: { ...guest, camperLength: takesCamper ? camperLength : null }, stays }
}

function fields(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {}
}
