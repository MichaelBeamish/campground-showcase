import { describe, expect, it } from 'vitest'
import { canDepart, tapDay } from './pickNights'

const STAYS = [{ siteId: 'A1', arrive: '2027-06-10', depart: '2027-06-13' }]
const started = { siteId: 'A1', arrive: '2027-06-07', depart: null }

describe('picking nights on the calendar', () => {
  it('starts with an open night and ends with the day of departure', () => {
    expect(tapDay(STAYS, null, 'A1', '2027-06-07')).toEqual(started)
    expect(tapDay(STAYS, started, 'A1', '2027-06-09')?.depart).toBe('2027-06-09')
  })

  it('allows leaving the day the next guest arrives, but not later', () => {
    expect(canDepart(STAYS, started, 'A1', '2027-06-10')).toBe(true)
    expect(canDepart(STAYS, started, 'A1', '2027-06-11')).toBe(false)
  })

  it('ignores a booked night', () => {
    expect(tapDay(STAYS, null, 'A1', '2027-06-11')).toBeNull()
    expect(tapDay(STAYS, started, 'A1', '2027-06-11')).toEqual(started)
  })

  it('starts over on another site, an earlier day, or past a booking', () => {
    expect(tapDay(STAYS, started, 'B2', '2027-06-09')?.siteId).toBe('B2')
    expect(tapDay(STAYS, started, 'A1', '2027-06-05')?.arrive).toBe('2027-06-05')
    expect(tapDay(STAYS, started, 'A1', '2027-06-14')?.arrive).toBe('2027-06-14')
  })
})
