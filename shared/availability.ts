/** Which nights are taken. The website uses this to show open sites; the database has the final say (drizzle/0001). */

/** A stay on a site, with no word about who is staying: this is all a guest may see. */
export type Stay = { siteId: string; arrive: string; depart: string }

/** Whether the site is free for every night from `arrive` up to, but not including, `depart`. */
export function isOpen(stays: Stay[], siteId: string, arrive: string, depart: string): boolean {
  return !stays.some(
    (stay) => stay.siteId === siteId && stay.arrive < depart && arrive < stay.depart,
  )
}

/** The latest day someone arriving on `arrive` could leave: the day the next guest comes. Null means no limit. */
export function latestDeparture(stays: Stay[], siteId: string, arrive: string): string | null {
  const next = stays
    .filter((stay) => stay.siteId === siteId && stay.arrive >= arrive)
    .map((stay) => stay.arrive)
    .sort()
  return next[0] ?? null
}
