import { describe, expect, it } from 'vitest'
import { isOpen, latestDeparture } from './availability'

const STAYS = [
  { siteId: 'A1', arrive: '2027-06-20', depart: '2027-06-22' },
  { siteId: 'A1', arrive: '2027-06-10', depart: '2027-06-13' },
]

describe('isOpen', () => {
  it('needs every night to be free', () => {
    expect(isOpen(STAYS, 'A1', '2027-06-12', '2027-06-14')).toBe(false)
    expect(isOpen(STAYS, 'A1', '2027-06-01', '2027-06-30')).toBe(false)
    expect(isOpen(STAYS, 'A1', '2027-06-14', '2027-06-18')).toBe(true)
  })

  it('lets one guest arrive the day another departs', () => {
    expect(isOpen(STAYS, 'A1', '2027-06-13', '2027-06-20')).toBe(true)
  })

  it('looks at one site at a time', () => {
    expect(isOpen(STAYS, 'B1', '2027-06-10', '2027-06-13')).toBe(true)
  })
})

describe('latestDeparture', () => {
  it('is the day the next guest arrives, or no limit', () => {
    expect(latestDeparture(STAYS, 'A1', '2027-06-01')).toBe('2027-06-10')
    expect(latestDeparture(STAYS, 'A1', '2027-06-13')).toBe('2027-06-20')
    expect(latestDeparture(STAYS, 'A1', '2027-06-22')).toBeNull()
  })
})
