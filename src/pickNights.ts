/** Choosing a stay on the calendar: tap the first night, then the day you leave. */
import { isOpen, latestDeparture, type Stay } from '../shared/availability'
import { addDays } from '../shared/dates'

export type Pick = { siteId: string; arrive: string; depart: string | null }

/** Whether tapping this day would finish the stay that was started. */
export function canDepart(stays: Stay[], pick: Pick | null, siteId: string, day: string): boolean {
  if (!pick || pick.depart || pick.siteId !== siteId || day <= pick.arrive) return false
  const latest = latestDeparture(stays, siteId, pick.arrive)
  return latest === null || day <= latest
}

/** What a tap does: finish the stay, start a new one, or nothing if that night is booked. */
export function tapDay(stays: Stay[], pick: Pick | null, siteId: string, day: string): Pick | null {
  if (pick && canDepart(stays, pick, siteId, day)) return { ...pick, depart: day }
  if (isOpen(stays, siteId, day, addDays(day, 1))) return { siteId, arrive: day, depart: null }
  return pick
}
