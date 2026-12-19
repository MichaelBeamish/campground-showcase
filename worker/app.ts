import { and, asc, eq, gt, ne } from 'drizzle-orm'
import { Hono } from 'hono'
import { getCookie, setCookie } from 'hono/cookie'
import { SITES } from '../campground/areas'
import { CAMPGROUND } from '../campground/details'
import { checkBooking, type Confirmation } from '../shared/booking'
import { dateIn } from '../shared/dates'
import { actionsFor, applyAction, type Reservation } from '../shared/reservation'
import { saveBooking } from './booking'
import type { Database } from './db/connect'
import { guests, reservations } from './db/schema'
import { catchUp, createDemo, DEMO, demoExists } from './demo'

const COOKIE = 'demo'
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/

/** The part of Cloudflare's rate limiter we use. */
export type Limiter = { limit(options: { key: string }): Promise<{ success: boolean }> }
type Env<B> = { Bindings: B; Variables: { db: Database; demoId: string } }

/** Builds the API. The caller says how to reach the database and limiter, so tests can bring their own. */
export function createApp<B extends object>(
  openDatabase: (env: B) => Database,
  newDemoLimiter: (env: B) => Limiter,
) {
  const app = new Hono<Env<B>>()

  app.get('/api/health', (c) => c.json({ ok: true }))

  app.use('/api/*', async (c, next) => {
    c.set('db', openDatabase(c.env))
    await next()
  })

  /** The website calls this first. It keeps the visitor's copy if there is one, or makes it. */
  app.post('/api/demo', async (c) => {
    const current = getCookie(c, COOKIE)
    if (current && UUID.test(current) && (await demoExists(c.var.db, current))) {
      await catchUp(c.var.db, current, dateIn(CAMPGROUND.timeZone))
      return c.json({ created: false })
    }
    // Cloudflare sets this header itself, so a visitor can't fake it.
    const address = c.req.header('cf-connecting-ip') ?? 'unknown'
    if (!(await newDemoLimiter(c.env).limit({ key: address })).success) {
      return c.json({ error: 'too-many-demos' }, 429)
    }
    setCookie(c, COOKIE, await createDemo(c.var.db), {
      httpOnly: true,
      secure: new URL(c.req.url).protocol === 'https:',
      sameSite: 'Lax',
      path: '/',
      maxAge: DEMO.keepDays * 24 * 60 * 60,
    })
    return c.json({ created: true }, 201)
  })

  // Every route below works inside the visitor's own copy, and nothing else.
  app.use('/api/*', async (c, next) => {
    const id = getCookie(c, COOKIE)
    if (!id || !UUID.test(id) || !(await demoExists(c.var.db, id))) {
      return c.json({ error: 'no-demo' }, 401)
    }
    c.set('demoId', id)
    await next()
  })

  /** Taken nights from today on. Guests see this, so it must never say who is staying. */
  app.get('/api/booked', async (c) => {
    const rows = await c.var.db
      .select({
        siteId: reservations.siteId,
        arrive: reservations.arrive,
        depart: reservations.depart,
      })
      .from(reservations)
      .where(
        and(
          eq(reservations.demoId, c.var.demoId),
          ne(reservations.status, 'cancelled'),
          gt(reservations.depart, dateIn(CAMPGROUND.timeZone)),
        ),
      )
    return c.json(rows)
  })

  app.post('/api/bookings', async (c) => {
    const input: unknown = await c.req.json().catch(() => null)
    const booking = checkBooking(input, SITES, dateIn(CAMPGROUND.timeZone))
    if (!booking.ok) return c.json({ error: 'invalid', message: booking.message }, 400)

    const { guest, stays } = booking
    const code = await saveBooking(c.var.db, c.var.demoId, guest, stays)
    if (!code) return c.json({ error: 'taken' }, 409)
    const total = stays.reduce((sum, stay) => sum + stay.total, 0)
    return c.json({ code, total, guest, stays } satisfies Confirmation, 201)
  })

  /** For the host. A real site needs a login in front of this (docs/using-as-a-template.md). */
  app.get('/api/reservations', async (c) => {
    const rows: Reservation[] = await c.var.db
      .select({
        id: reservations.id,
        code: reservations.code,
        siteId: reservations.siteId,
        arrive: reservations.arrive,
        depart: reservations.depart,
        status: reservations.status,
        total: reservations.total,
        guestId: reservations.guestId,
        guestName: guests.name,
        email: guests.email,
        phone: guests.phone,
        city: guests.city,
        camperLength: guests.camperLength,
        notes: guests.notes,
      })
      .from(reservations)
      .innerJoin(
        guests,
        and(eq(guests.demoId, reservations.demoId), eq(guests.id, reservations.guestId)),
      )
      .where(eq(reservations.demoId, c.var.demoId))
      .orderBy(asc(reservations.arrive), asc(reservations.siteId))
    return c.json(rows)
  })

  /** The host checks a guest in or out, or cancels. */
  app.post('/api/reservations/:id/:action', async (c) => {
    const { id, action } = c.req.param()
    if (!UUID.test(id)) return c.json({ error: 'not-found' }, 404)
    const own = and(eq(reservations.demoId, c.var.demoId), eq(reservations.id, id))
    const [stay] = await c.var.db.select().from(reservations).where(own)
    if (!stay) return c.json({ error: 'not-found' }, 404)

    const today = dateIn(CAMPGROUND.timeZone)
    const allowed = actionsFor(stay, today).find((item) => item === action)
    const changed =
      allowed &&
      (await c.var.db
        .update(reservations)
        .set(applyAction(stay, allowed, today))
        // Only if nobody changed it since we looked, for example in another tab.
        .where(and(own, eq(reservations.status, stay.status)))
        .returning({ status: reservations.status, depart: reservations.depart }))
    if (!changed?.length) return c.json({ error: 'not-allowed' }, 409)
    return c.json(changed[0]!)
  })

  return app
}
