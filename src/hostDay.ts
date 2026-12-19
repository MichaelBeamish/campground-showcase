/** What is happening at the campground on a given day, worked out from the reservations. */
import type { Reservation } from '../shared/reservation'

const byArrival = (a: Reservation, b: Reservation) => a.arrive.localeCompare(b.arrive)
const active = (stays: Reservation[]) => stays.filter((stay) => stay.status !== 'cancelled')

/** Should have arrived, or left, on an earlier day. */
export function isOverdue(stay: Reservation, today: string): boolean {
  return (
    (stay.status === 'booked' && stay.arrive < today) ||
    (stay.status === 'checked-in' && stay.depart < today)
  )
}

/** Still there after the day they should have left. */
const overstays = (stay: Reservation, today: string) =>
  stay.status === 'checked-in' && stay.depart < today

/** The host's to-do list for today. */
export function todayAt(stays: Reservation[], today: string) {
  const list = active(stays).sort(byArrival)
  return {
    overdue: list.filter((stay) => isOverdue(stay, today)),
    arriving: list.filter((stay) => stay.arrive === today),
    // Someone who never checked in can't leave. They are overdue instead.
    leaving: list.filter((stay) => stay.depart === today && stay.status !== 'booked'),
    /** Sites nobody else can have tonight. Two guests can share one when the first is overdue. */
    taken: new Set(
      list
        .filter((stay) => (stay.arrive <= today && today < stay.depart) || overstays(stay, today))
        .map((stay) => stay.siteId),
    ).size,
    tonight: list.filter(
      (stay) =>
        (stay.status !== 'checked-out' && stay.arrive <= today && today < stay.depart) ||
        overstays(stay, today),
    ),
  }
}

export type SiteDay = {
  look: 'open' | 'arriving' | 'staying' | 'leaving' | 'changeover' | 'overdue'
  overdue?: Reservation
  leaving?: Reservation
  /** Whoever sleeps there that night, newly arrived or not. */
  tonight?: Reservation
  next?: Reservation
}

/** One site on one day. With a changeover, one guest leaves and another arrives. */
export function siteDay(stays: Reservation[], siteId: string, day: string, today: string): SiteDay {
  const list = active(stays)
    .filter((stay) => stay.siteId === siteId)
    .sort(byArrival)
  const overdue = list.find((stay) =>
    overstays(stay, today)
      ? stay.depart <= day && day <= today
      : isOverdue(stay, today) && stay.arrive <= day && day < stay.depart,
  )
  // An overdue guest didn't leave when the dates say, or was never there to leave.
  const left = list.find((stay) => stay.depart === day && !isOverdue(stay, today))
  const sleeps = list.find((stay) => stay !== overdue && stay.arrive <= day && day < stay.depart)
  // Came and went today: the night is paid for, but nobody is there.
  const gone = sleeps?.status === 'checked-out' && day >= today
  const leaving = gone ? sleeps : left
  const tonight = gone ? undefined : sleeps
  const next = list.find((stay) => stay.arrive > day)
  return { look: lookOf(), overdue, leaving, tonight, next }

  function lookOf(): SiteDay['look'] {
    if (overdue) return 'overdue'
    if (tonight?.arrive === day) return leaving ? 'changeover' : 'arriving'
    if (tonight) return 'staying'
    return leaving ? 'leaving' : 'open'
  }
}
