import { eq, sql } from 'drizzle-orm'
import { beforeAll, describe, expect, it } from 'vitest'
import { SITES } from '../campground/areas'
import { createApp } from './app'
import type { Database } from './db/connect'
import { demos, guests, reservations } from './db/schema'
import { openTestDatabase } from './db/testDatabase'
import { createDemo, demoExists, removeOldDemos } from './demo'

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
