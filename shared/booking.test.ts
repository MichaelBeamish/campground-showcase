import { describe, expect, it } from 'vitest'
import { SITES } from '../campground/areas'
import { BOOKING, checkBooking } from './booking'
import { addDays } from './dates'

const TODAY = '2027-06-01'
const TENT = SITES.find((site) => site.maxLength === undefined)!
const RV = SITES.find((site) => site.maxLength !== undefined)!
const GUEST = {
  name: 'Jamie Rivers',
  email: 'jamie@example.com',
  phone: '(555) 555-0123',
  city: 'Toledo, OH',
  camperLength: 20,
}
const stay = (siteId: string, arrive = '2027-06-10', depart = '2027-06-13') => ({
  siteId,
  arrive,
  depart,
})
const check = (stays: unknown, guest: unknown = GUEST) =>
  checkBooking({ guest, stays }, SITES, TODAY)

describe('checkBooking', () => {
  it('prices each stay from the site, whatever the request claims', () => {
    const result = check([{ ...stay(TENT.id), total: 1 }, stay(RV.id, '2027-06-10', '2027-06-11')])
    expect(result.ok && result.stays.map((item) => item.total)).toEqual([TENT.rate * 3, RV.rate])
  })

  it('needs a camper length that fits, but only for sites that take campers', () => {
    const none = { ...GUEST, camperLength: null }
    expect(check([stay(TENT.id)], none).ok).toBe(true)
    expect(check([stay(RV.id)], none).ok).toBe(false)
    expect(check([stay(RV.id)], { ...GUEST, camperLength: RV.maxLength! + 1 }).ok).toBe(false)
    expect(check([stay(RV.id)], { ...GUEST, camperLength: RV.maxLength! }).ok).toBe(true)
  })

  it('refuses dates nobody can book', () => {
    const refused = [
      ['2027-05-31', '2027-06-02'],
      ['2027-06-10', '2027-06-10'],
      ['2027-06-31', '2027-07-02'],
      ['2027-06-10', addDays('2027-06-10', BOOKING.maxNights + 1)],
      [addDays(TODAY, BOOKING.maxDaysAhead + 1), addDays(TODAY, BOOKING.maxDaysAhead + 2)],
    ] as const
    for (const [arrive, depart] of refused) {
      expect(check([stay(TENT.id, arrive, depart)]).ok, `${arrive} to ${depart}`).toBe(false)
    }
    expect(check([stay(TENT.id, TODAY, addDays(TODAY, BOOKING.maxNights))]).ok).toBe(true)
  })

  it('refuses the same site twice on one night, but allows back-to-back stays', () => {
    expect(check([stay(TENT.id), stay(TENT.id, '2027-06-12', '2027-06-14')]).ok).toBe(false)
    expect(check([stay(TENT.id), stay(TENT.id, '2027-06-13', '2027-06-14')]).ok).toBe(true)
  })

  it('survives nonsense', () => {
    for (const stays of [null, [], [null], ['x'], [stay('nowhere')], Array(11).fill(stay('T1'))]) {
      expect(check(stays).ok).toBe(false)
    }
    for (const guest of [
      null,
      {},
      { ...GUEST, email: 'jamie' },
      { ...GUEST, name: 'x'.repeat(101) },
    ]) {
      expect(check([stay(TENT.id)], guest).ok).toBe(false)
    }
    expect(checkBooking(null, SITES, TODAY).ok).toBe(false)
  })
})
