/** The days along the top of the guest's and the host's calendar. */
import { addDays, formatDay } from '../shared/dates'

export const CALENDAR = {
  /** Days shown at once, and how far the Earlier and Later buttons move. */
  days: 28,
  step: 14,
  /** Days shown before the one that matters: the guest's arrival, or the host's today. */
  lead: 3,
}

export type CalendarDay = { date: string; weekday: string; day: string; month: string }

/** The month is only filled in where it needs showing: on the first day, and when a new one starts. */
export function calendarDays(start: string): CalendarDay[] {
  return Array.from({ length: CALENDAR.days }, (_, index) => {
    const date = addDays(start, index)
    const [weekday, month, day] = formatDay(date).replace(',', '').split(' ')
    return { date, weekday: weekday!, day: day!, month: index === 0 || day === '1' ? month! : '' }
  })
}
