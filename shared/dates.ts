/** Calendar dates as `YYYY-MM-DD` text. No times or time zones, so a stay can't shift by a day. */

/** The calendar date where the visitor is. */
export function toDateText(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function addDays(dateText: string, days: number): string {
  const date = new Date(`${dateText}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

/** The first Friday after the given date: a friendly default for a weekend stay. */
export function nextFriday(dateText: string): string {
  const weekday = new Date(`${dateText}T00:00:00Z`).getUTCDay()
  return addDays(dateText, (5 - weekday + 7) % 7 || 7)
}
