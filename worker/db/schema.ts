import { sql } from 'drizzle-orm'
import {
  check,
  date,
  foreignKey,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core'

/** One private copy of the sample data, made for one browser (ADR 0002). Deleting it deletes everything in it. */
export const demos = pgTable(
  'demos',
  {
    id: uuid().primaryKey(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index().on(table.createdAt)],
)

export const guests = pgTable(
  'guests',
  {
    demoId: uuid()
      .notNull()
      .references(() => demos.id, { onDelete: 'cascade' }),
    id: uuid().notNull(),
    name: text().notNull(),
    email: text().notNull(),
    phone: text().notNull(),
    city: text().notNull(),
    /** Camper length in feet; empty for tent campers. */
    camperLength: integer(),
    notes: text().notNull().default(''),
  },
  (table) => [primaryKey({ columns: [table.demoId, table.id] })],
)

export const STATUSES = ['booked', 'checked-in', 'checked-out', 'cancelled'] as const

/**
 * One stay on one site. `arrive` and `depart` are calendar dates; the night of `depart` is free.
 * The rule against overlapping stays can't be written here, so it's in its own migration (drizzle/0001).
 */
export const reservations = pgTable(
  'reservations',
  {
    demoId: uuid()
      .notNull()
      .references(() => demos.id, { onDelete: 'cascade' }),
    id: uuid().notNull(),
    /** What the guest quotes on the phone. Reservations made in one checkout share it. */
    code: text().notNull(),
    guestId: uuid().notNull(),
    /** A site's ID in campground/areas.ts. */
    siteId: text().notNull(),
    arrive: date().notNull(),
    depart: date().notNull(),
    status: text({ enum: STATUSES }).notNull().default('booked'),
    /** Whole dollars, fixed when booked, so later rate changes don't rewrite history. */
    total: integer().notNull(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.demoId, table.id] }),
    // Both columns, so a stay can never point at a guest in someone else's copy.
    foreignKey({
      columns: [table.demoId, table.guestId],
      foreignColumns: [guests.demoId, guests.id],
    }).onDelete('cascade'),
    check('reservations_dates', sql`${table.depart} > ${table.arrive}`),
    check(
      'reservations_status',
      sql`${table.status} in ('booked', 'checked-in', 'checked-out', 'cancelled')`,
    ),
  ],
)
