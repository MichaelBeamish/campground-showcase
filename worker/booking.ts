/** Saves a booking: one new guest and all of their stays, or nothing. */
import { sql } from 'drizzle-orm'
import type { Contact, PricedStay } from '../shared/booking'
import type { Database } from './db/connect'
import { guests, reservations } from './db/schema'

/** No 0/O or 1/I/L, so a code can be read out over the phone. */
const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const CODE_LENGTH = 6

/** `random` gives numbers from 0 up to 1. The sample stays bring their own, so they come out the same every time. */
export function makeCode(random: () => number): string {
  const letter = () => LETTERS[Math.floor(random() * LETTERS.length)]
  return Array.from({ length: CODE_LENGTH }, letter).join('')
}

/** Hard to guess, unlike Math.random. */
const secureRandom = () => crypto.getRandomValues(new Uint32Array(1))[0]! / 2 ** 32

/**
 * Returns the confirmation code, or null if any of the sites was taken. There is no "is it free?" check first:
 * someone could book between the check and the save. The database's own rule (drizzle/0001) decides.
 */
export async function saveBooking(
  db: Database,
  demoId: string,
  guest: Contact,
  stays: PricedStay[],
): Promise<string | null> {
  const code = makeCode(secureRandom)
  const rows = stays.map((stay) => ({ ...stay, id: crypto.randomUUID() }))
  try {
    // One statement, so it all happens or none of it does.
    await db.execute(sql`
      with guest as (
        insert into ${guests} (demo_id, id, name, email, phone, city, camper_length)
        values (${demoId}::uuid, ${crypto.randomUUID()}::uuid, ${guest.name}, ${guest.email}, ${guest.phone},
          ${guest.city}, ${guest.camperLength}::int)
        returning demo_id, id
      )
      insert into ${reservations} (demo_id, id, code, guest_id, site_id, arrive, depart, total)
      select guest.demo_id, r."id", ${code}, guest.id, r."siteId", r."arrive", r."depart", r."total"
      from guest, jsonb_to_recordset(${JSON.stringify(rows)}::jsonb) as r(
        "id" uuid, "siteId" text, "arrive" date, "depart" date, "total" int)
    `)
    return code
  } catch (error) {
    if (isDoubleBooking(error)) return null
    throw error
  }
}

/** Drizzle wraps the database's error, so look through the causes too. */
function isDoubleBooking(error: unknown): boolean {
  if (!(error instanceof Error)) return false
  if ('constraint' in error && error.constraint === 'reservations_no_double_booking') return true
  return isDoubleBooking(error.cause)
}
