import { and, eq, sql } from 'drizzle-orm'
import { beforeAll, describe, expect, it } from 'vitest'
import { SITES } from '../campground/areas'
import { CAMPGROUND } from '../campground/details'
import type { Confirmation } from '../shared/booking'
import { addDays, dateIn } from '../shared/dates'
import { createApp } from './app'
import type { Database } from './db/connect'
import { demos, guests, reservations } from './db/schema'
import { openTestDatabase } from './db/testDatabase'
import { catchUp, createDemo, demoExists, removeOldDemos } from './demo'

let db: Database
const noLimit = () => ({ limit: async () => ({ success: true }) })
const app = createApp(() => db, noLimit)

beforeAll(async () => {
  db = await openTestDatabase()
})

/** Opens the website in a new browser and returns its cookie. */
async function visit(): Promise<string> {
  const response = await app.request('/api/demo', { method: 'POST' })
  expect(response.status).toBe(201)
  return response.headers.get('set-cookie')!.split(';')[0]!
}

const get = (path: string, cookie: string) => app.request(path, { headers: { cookie } })
type Row = { id: string; guestId: string }

describe('API', () => {
  it('reports that it is running, without a database', async () => {
    const response = await createApp(() => {
      throw new Error('no database')
    }, noLimit).request('/api/health')
    expect(await response.json()).toEqual({ ok: true })
  })

  it('makes a copy on the first visit and keeps it on the next', async () => {
    const cookie = await visit()
    const again = await app.request('/api/demo', { method: 'POST', headers: { cookie } })
    expect(await again.json()).toEqual({ created: false })
    expect(again.headers.get('set-cookie')).toBeNull()
  })

  it('stops one address from making many copies, but still serves the one it has', async () => {
    const used = new Map<string, number>()
    const limited = createApp(
      () => db,
      () => ({
        limit: async ({ key }) => {
          used.set(key, (used.get(key) ?? 0) + 1)
          return { success: used.get(key)! <= 1 }
        },
      }),
    )
    const post = (address: string, cookie = '') =>
      limited.request('/api/demo', {
        method: 'POST',
        headers: { 'cf-connecting-ip': address, cookie },
      })
    const first = await post('192.0.2.1')
    expect(first.status).toBe(201)
    expect((await post('192.0.2.1')).status).toBe(429)
    expect((await post('192.0.2.2')).status).toBe(201)
    const cookie = first.headers.get('set-cookie')!.split(';')[0]!
    expect((await post('192.0.2.1', cookie)).status).toBe(200)
  })

  it('never shows one visitor the data of another', async () => {
    const [anna, bob] = [await visit(), await visit()]
    const annas = (await (await get('/api/reservations', anna)).json()) as Row[]
    const bobs = (await (await get('/api/reservations', bob)).json()) as Row[]
    expect(annas.length).toBeGreaterThan(100)
    expect(bobs.length).toBe(annas.length)
    const annasIds = new Set(annas.flatMap((row) => [row.id, row.guestId]))
    expect(bobs.filter((row) => annasIds.has(row.id) || annasIds.has(row.guestId))).toEqual([])
  })

  it('tells guests which nights are taken, but not by whom', async () => {
    const cookie = await visit()
    const booked = (await (await get('/api/booked', cookie)).json()) as object[]
    expect(booked.length).toBeGreaterThan(50)
    for (const stay of booked) expect(Object.keys(stay)).toEqual(['siteId', 'arrive', 'depart'])

    const demoId = cookie.split('=')[1]!
    await db
      .update(reservations)
      .set({ status: 'cancelled' })
      .where(eq(reservations.demoId, demoId))
    expect(await (await get('/api/booked', cookie)).json()).toEqual([])
  })

  it('shows nothing without a valid copy', async () => {
    for (const cookie of ['', 'demo=nonsense', `demo=${crypto.randomUUID()}`]) {
      expect((await get('/api/reservations', cookie)).status).toBe(401)
    }
  })
})

describe('booking', () => {
  const [site, other] = SITES.filter((site) => site.maxLength === undefined)
  const guest = {
    name: 'Jamie Rivers',
    email: 'jamie@example.com',
    phone: '(555) 555-0123',
    city: 'Toledo, OH',
    camperLength: null,
  }
  // Past the sample stays, but within the year guests can book.
  const day = (days: number) => addDays(dateIn(CAMPGROUND.timeZone), 200 + days)
  const stay = (siteId: string, from = 0, to = 3) => ({
    siteId,
    arrive: day(from),
    depart: day(to),
  })
  const book = (cookie: string, stays: object[]) =>
    app.request('/api/bookings', {
      method: 'POST',
      headers: { cookie },
      body: JSON.stringify({ guest, stays }),
    })
  const list = async (cookie: string) =>
    (await (await get('/api/reservations', cookie)).json()) as {
      code: string
      siteId: string
      guestName: string
      total: number
    }[]

  it('books several sites under one code, only in the visitor’s own copy', async () => {
    const [anna, bob] = [await visit(), await visit()]
    const response = await book(anna, [stay(site!.id), { ...stay(other!.id, 5, 6), total: 1 }])
    expect(response.status).toBe(201)
    const { code, total } = (await response.json()) as Confirmation
    expect(total).toBe(site!.rate * 3 + other!.rate)

    const mine = (await list(anna)).filter((row) => row.code === code)
    expect(mine.map((row) => [row.siteId, row.guestName, row.total])).toEqual([
      [site!.id, guest.name, site!.rate * 3],
      [other!.id, guest.name, other!.rate],
    ])
    expect((await list(bob)).filter((row) => row.code === code)).toEqual([])
  })

  it('books nothing at all if one of the sites was taken', async () => {
    const cookie = await visit()
    expect((await book(cookie, [stay(site!.id)])).status).toBe(201)
    const before = await list(cookie)
    const response = await book(cookie, [stay(other!.id), stay(site!.id, 2, 4)])
    expect(response.status).toBe(409)
    expect(await list(cookie)).toEqual(before)
    const people = await db
      .select()
      .from(guests)
      .where(and(eq(guests.demoId, cookie.split('=')[1]!), eq(guests.name, guest.name)))
    expect(people).toHaveLength(1)
  })

  it('refuses a request that breaks the rules', async () => {
    const cookie = await visit()
    expect((await book(cookie, [stay(site!.id, 3, 3)])).status).toBe(400)
    const nonsense = { method: 'POST', headers: { cookie }, body: 'nonsense' }
    expect((await app.request('/api/bookings', nonsense)).status).toBe(400)
    expect((await book('', [stay(site!.id)])).status).toBe(401)
  })
})

describe('host actions', () => {
  const today = dateIn(CAMPGROUND.timeZone)
  type Row = { id: string; siteId: string; arrive: string; depart: string; status: string }
  let cookie: string
  let demoId: string
  let guestId: string
  let next = 0

  beforeAll(async () => {
    cookie = await visit()
    demoId = cookie.split('=')[1]!
    guestId = (await db.select().from(guests).where(eq(guests.demoId, demoId)))[0]!.id
    await db.delete(reservations).where(eq(reservations.demoId, demoId))
  })

  /** Puts a stay on a site of its own. Days count from today. */
  async function add(from: number, to: number, status: 'booked' | 'checked-in' = 'booked') {
    const id = crypto.randomUUID()
    const siteId = SITES[next++]!.id
    const dates = { arrive: addDays(today, from), depart: addDays(today, to) }
    await db
      .insert(reservations)
      .values({ demoId, id, code: 'TEST', guestId, siteId, total: 1, status, ...dates })
    return { id, siteId }
  }
  const act = (id: string, action: string, as = cookie) =>
    app.request(`/api/reservations/${id}/${action}`, { method: 'POST', headers: { cookie: as } })
  const find = async (id: string) =>
    ((await (await get('/api/reservations', cookie)).json()) as Row[]).find((row) => row.id === id)!
  const taken = async (siteId: string) =>
    ((await (await get('/api/booked', cookie)).json()) as Row[]).filter(
      (row) => row.siteId === siteId,
    )

  it('checks a guest in, and out early, which frees the nights that are left', async () => {
    const { id, siteId } = await add(-2, 4)
    expect((await act(id, 'check-in')).status).toBe(200)
    expect(await (await act(id, 'check-out')).json()).toEqual({
      status: 'checked-out',
      depart: today,
    })
    expect(await taken(siteId)).toEqual([])
  })

  it('frees the site when a stay is cancelled', async () => {
    const { id, siteId } = await add(5, 8)
    expect(await taken(siteId)).toHaveLength(1)
    expect((await act(id, 'cancel')).status).toBe(200)
    expect(await taken(siteId)).toEqual([])
  })

  it('refuses what makes no sense', async () => {
    const { id } = await add(5, 8)
    for (const action of ['check-in', 'check-out', 'delete']) {
      expect((await act(id, action)).status).toBe(409)
    }
    expect((await find(id)).status).toBe('booked')
    expect((await act('nonsense', 'cancel')).status).toBe(404)
  })

  it("can't touch another visitor's reservations", async () => {
    const { id } = await add(5, 8)
    expect((await act(id, 'cancel', await visit())).status).toBe(404)
    expect((await find(id)).status).toBe('booked')
  })
})

describe('a copy opened again days later', () => {
  it('moves sample guests along, leaves two examples, and never touches the visitor’s own stays', async () => {
    const demoId = await createDemo(db)
    const now = addDays(dateIn(CAMPGROUND.timeZone), 4)
    const all = () => db.select().from(reservations).where(eq(reservations.demoId, demoId))
    const [guest] = await db.select().from(guests).where(eq(guests.demoId, demoId))
    const own = crypto.randomUUID()
    await db
      .delete(reservations)
      .where(and(eq(reservations.demoId, demoId), eq(reservations.siteId, 'T1')))
    await db.insert(reservations).values({
      demoId,
      id: own,
      code: 'MINE',
      guestId: guest!.id,
      siteId: 'T1',
      total: 1,
      arrive: addDays(now, -3),
      depart: addDays(now, -2),
    })

    const overdue = (rows: Awaited<ReturnType<typeof all>>) =>
      rows.filter(
        (row) =>
          row.id !== own &&
          ((row.status === 'booked' && row.arrive < now) ||
            (row.status === 'checked-in' && row.depart < now)),
      )
    expect(overdue(await all()).length).toBeGreaterThan(5)
    await catchUp(db, demoId, now)
    const after = await all()
    expect(overdue(after).length).toBeLessThanOrEqual(2)
    expect(after.find((row) => row.id === own)!.status).toBe('booked')

    await catchUp(db, demoId, now) // a second visit the same day changes nothing
    const status = (rows: typeof after) => rows.map((row) => `${row.id} ${row.status}`).sort()
    expect(status(await all())).toEqual(status(after))
  })
})

describe('double-booking rule in the database', () => {
  let demoId: string
  let guestId: string
  const stay = (arrive: string, depart: string, more = {}) =>
    db.insert(reservations).values({
      demoId,
      id: crypto.randomUUID(),
      code: 'TEST',
      guestId,
      siteId: SITES[0]!.id,
      arrive,
      depart,
      total: 1,
      ...more,
    })
  const refusal = { cause: { constraint: 'reservations_no_double_booking' } }

  beforeAll(async () => {
    demoId = await createDemo(db)
    guestId = (await db.select().from(guests).where(eq(guests.demoId, demoId)))[0]!.id
    await stay('2030-06-10', '2030-06-13')
  })

  it('refuses any stay that shares a night', async () => {
    await expect(stay('2030-06-12', '2030-06-14')).rejects.toMatchObject(refusal)
    await expect(stay('2030-06-11', '2030-06-12')).rejects.toMatchObject(refusal)
    await expect(stay('2030-06-01', '2030-06-30')).rejects.toMatchObject(refusal)
  })

  it('allows arriving on the day another guest departs', async () => {
    await stay('2030-06-13', '2030-06-15')
    await stay('2030-06-08', '2030-06-10')
  })

  it('allows the same dates on another site, and in another copy', async () => {
    await stay('2030-06-10', '2030-06-13', { siteId: SITES[1]!.id })
    const other = await createDemo(db)
    const [guest] = await db.select().from(guests).where(eq(guests.demoId, other))
    await stay('2030-06-10', '2030-06-13', { demoId: other, guestId: guest!.id })
  })

  it('frees the site when a stay is cancelled', async () => {
    const id = crypto.randomUUID()
    await stay('2030-07-01', '2030-07-05', { id })
    await db.update(reservations).set({ status: 'cancelled' }).where(eq(reservations.id, id))
    await stay('2030-07-01', '2030-07-05')
  })

  it("refuses a stay for a guest in someone else's copy", async () => {
    const other = await createDemo(db)
    await expect(stay('2030-08-01', '2030-08-02', { demoId: other })).rejects.toThrow()
  })
})

describe('clearing out old copies', () => {
  it('deletes copies after 7 days, with everything in them', async () => {
    const [old, recent] = [await createDemo(db), await createDemo(db)]
    await db
      .update(demos)
      .set({ createdAt: sql`now() - interval '8 days'` })
      .where(eq(demos.id, old))
    expect(await demoExists(db, old)).toBe(false) // already closed, even before it's deleted
    await removeOldDemos(db)
    expect(await db.select().from(reservations).where(eq(reservations.demoId, old))).toEqual([])
    expect(await db.select().from(guests).where(eq(guests.demoId, old))).toEqual([])
    expect(await demoExists(db, recent)).toBe(true)
  })

  it('keeps only the newest copies when there are too many', async () => {
    const newest = await createDemo(db)
    await removeOldDemos(db, 1)
    expect((await db.select().from(demos)).map((demo) => demo.id)).toEqual([newest])
  })
})
