import { describe, expect, it } from 'vitest'
import { SITES } from '../campground/areas'
import { fitsCamper } from '../shared/sites'
import { makeSeed } from './seed'

const TODAY = '2026-12-18'
const { guests, reservations } = makeSeed(TODAY, SITES)
const active = reservations.filter((stay) => stay.status !== 'cancelled')

describe('sample data', () => {
  it('has about 60 guests and 150 reservations, all clearly invented', () => {
    expect(guests).toHaveLength(60)
    expect(reservations.length).toBeGreaterThan(130)
    expect(reservations.length).toBeLessThan(170)
    expect(guests.every((guest) => guest.email.endsWith('@example.com'))).toBe(true)
    expect(new Set(guests.map((guest) => guest.phone)).size).toBe(60)
  })

  it('gives the host something to do today, and the guest something to book', () => {
    expect(active.filter((stay) => stay.arrive === TODAY).length).toBeGreaterThanOrEqual(5)
    expect(active.filter((stay) => stay.depart === TODAY).length).toBeGreaterThanOrEqual(5)
    const tonight = active.filter((stay) => stay.arrive <= TODAY && stay.depart > TODAY).length
    expect(tonight / SITES.length).toBeGreaterThan(0.4)
    expect(tonight / SITES.length).toBeLessThan(0.8)
  })

  it('only puts guests on sites that suit what they camp in', () => {
    const wrong = reservations.filter((stay) => {
      const site = SITES.find((s) => s.id === stay.siteId)!
      const length = guests.find((guest) => guest.id === stay.guestId)!.camperLength
      return site.maxLength === undefined ? length !== null : !length || !fitsCamper(site, length)
    })
    expect(wrong).toEqual([])
  })

  it('never has one guest in two places at once', () => {
    const clashes = active.filter((a) =>
      active.some(
        (b) =>
          a.id !== b.id && a.guestId === b.guestId && a.arrive < b.depart && b.arrive < a.depart,
      ),
    )
    expect(clashes).toEqual([])
  })

  it('moves with the calendar', () => {
    const later = makeSeed('2027-07-04', SITES).reservations
    expect(later.some((stay) => stay.arrive === '2027-07-04')).toBe(true)
  })
})
