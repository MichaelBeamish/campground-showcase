/** Calendar dates as `YYYY-MM-DD` text. No times or time zones, so a stay can't shift by a day. */

/** The calendar date in a time zone, such as the campground's, at a given moment. */
export function dateIn(timeZone: string, moment = new Date()): string {
  // The Canadian English format happens to be YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', { timeZone }).format(moment)
}

const DATE = /^\d{4}-\d{2}-\d{2}$/

/** A real calendar date: 2027-02-30 has the right shape but doesn't exist. */
export function isDate(text: string): boolean {
  return DATE.test(text) && !Number.isNaN(Date.parse(text)) && addDays(text, 0) === text
}

export function addDays(dateText: string, days: number): string {
  const date = new Date(`${dateText}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

export function nightsBetween(arrive: string, depart: string): number {
  return (Date.parse(depart) - Date.parse(arrive)) / 86_400_000
}

/** The first Friday after the given date: a friendly default for a weekend stay. */
export function nextFriday(dateText: string): string {
  const weekday = new Date(`${dateText}T00:00:00Z`).getUTCDay()
  return addDays(dateText, (5 - weekday + 7) % 7 || 7)
}

/** For people: "Fri, Dec 25". */
export function formatDay(dateText: string): string {
  return new Date(`${dateText}T00:00:00Z`).toLocaleDateString('en-US', {
    timeZone: 'UTC',
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}
