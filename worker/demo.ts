/** Private demo copies (ADR 0002): makes one per browser, finds it again, and clears out old ones. */
import { and, eq, gt, sql } from 'drizzle-orm'
import { SITES } from '../campground/areas'
import { CAMPGROUND } from '../campground/details'
import { addDays, dateIn } from '../shared/dates'
import type { Database } from './db/connect'
import { demos, guests, reservations } from './db/schema'
import { makeSeed } from './seed'

export const DEMO = {
  keepDays: 7,
  /** A ceiling on storage, whatever the traffic: past this many copies, the oldest go first. */
  maxCopies: 2000,
}

const oldest = sql`now() - make_interval(days => ${DEMO.keepDays})`

export async function demoExists(db: Database, id: string): Promise<boolean> {
  const found = await db
    .select({ id: demos.id })
    .from(demos)
    .where(and(eq(demos.id, id), gt(demos.createdAt, oldest)))
  return found.length > 0
}

/**
 * Makes a new copy and returns its ID. The copy is one SQL statement, so it exists completely or not at all,
 * without a transaction (Neon's HTTP connection sends statements one at a time).
 */
export async function createDemo(db: Database): Promise<string> {
  const id = crypto.randomUUID()
  const seed = makeSeed(dateIn(CAMPGROUND.timeZone), SITES)
  await db.execute(sql`
    with demo as (
      insert into ${demos} (id) values (${id}::uuid) returning id
    ), people as (
      insert into ${guests} (demo_id, id, name, email, phone, city, camper_length, notes)
      select demo.id, g.* from demo, jsonb_to_recordset(${JSON.stringify(seed.guests)}::jsonb) as g(
        "id" uuid, "name" text, "email" text, "phone" text, "city" text, "camperLength" int, "notes" text)
    )
    insert into ${reservations} (demo_id, id, code, guest_id, site_id, arrive, depart, status, total, created_at)
    select demo.id, r.* from demo, jsonb_to_recordset(${JSON.stringify(seed.reservations)}::jsonb) as r(
      "id" uuid, "code" text, "guestId" uuid, "siteId" text, "arrive" date, "depart" date, "status" text,
      "total" int, "createdAt" timestamptz)
  `)
  await removeOldDemos(db)
  return id
}

/** Runs whenever a copy is made, so no scheduled job is needed. */
export async function removeOldDemos(db: Database, maxCopies = DEMO.maxCopies): Promise<void> {
  await db.execute(sql`
    delete from ${demos} where created_at <= ${oldest}
      or id in (select id from ${demos} order by created_at desc offset ${maxCopies}::int)
  `)
}

/**
 * Checks sample guests in and out as the days pass, so a copy opened again later isn't full of overdue guests. One
 * late arrival and one late departure from yesterday are left as examples. Stays the visitor booked are never
 * touched: those were made after the copy was.
 */
export async function catchUp(db: Database, demoId: string, today: string): Promise<void> {
  const yesterday = addDays(today, -1)
  await db.execute(sql`
    with sample as (
      select r.id, r.status, r.arrive, r.depart from ${reservations} r
      join ${demos} d on d.id = r.demo_id and r.created_at < d.created_at
      where r.demo_id = ${demoId}::uuid and r.status in ('booked', 'checked-in')
    ), late_arrival as (
      select id from sample where status = 'booked' and arrive = ${yesterday}::date and depart > ${today}::date
      order by id limit 1
    ), late_departure as (
      select id from sample where depart = ${yesterday}::date order by id limit 1
    ), moved as (
      select id, case
        when depart < ${today}::date and id not in (select id from late_departure) then 'checked-out'
        else 'checked-in' end as status
      from sample where arrive < ${today}::date and id not in (select id from late_arrival)
    )
    update ${reservations} r set status = moved.status from moved
    where r.demo_id = ${demoId}::uuid and r.id = moved.id and r.status <> moved.status
  `)
}
