/** The guest's search (dates and camper length), kept in the page address so it can be shared or reloaded. */
import type { LocationQuery } from 'vue-router'
import { addDays, nextFriday } from '../shared/dates'

export type Search = { arrive: string; depart: string; length: number | null }

const DATE = /^\d{4}-\d{2}-\d{2}$/
const DEFAULT_NIGHTS = 2

/** A real calendar date: 2027-02-30 has the right shape but doesn't exist. */
function isDate(text: string): boolean {
  return DATE.test(text) && !Number.isNaN(Date.parse(text)) && addDays(text, 0) === text
}

/** Reads a search from the address. Anything missing or invalid falls back to next weekend. */
export function readSearch(query: LocationQuery, today: string): Search {
  const date = (value: unknown) => (typeof value === 'string' && isDate(value) ? value : null)

  const asked = date(query.arrive)
  const arrive = asked && asked >= today ? asked : nextFriday(today)
  const leave = date(query.depart)
  const length = Number(query.length)
  return {
    arrive,
    depart: leave && leave > arrive ? leave : addDays(arrive, DEFAULT_NIGHTS),
    length: Number.isInteger(length) && length > 0 ? length : null,
  }
}

export function writeSearch(search: Search): Record<string, string> {
  const query: Record<string, string> = { arrive: search.arrive, depart: search.depart }
  if (search.length) query.length = String(search.length)
  return query
}
