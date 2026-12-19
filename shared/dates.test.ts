import { describe, expect, it } from 'vitest'
import { addDays, dateIn, nextFriday, nightsBetween } from './dates'

describe('dates', () => {
  it('uses the calendar date of the time zone it is given', () => {
    const lateEvening = new Date('2026-01-06T03:30:00Z')
    expect(dateIn('America/New_York', lateEvening)).toBe('2026-01-05')
    expect(dateIn('UTC', lateEvening)).toBe('2026-01-06')
  })

  it('counts nights, also across a clock change', () => {
    expect(nightsBetween('2026-03-06', '2026-03-09')).toBe(3)
  })

  it('adds days across months, years and clock changes', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29')
    expect(addDays('2026-03-07', 2)).toBe('2026-03-09')
  })

  it('finds the next Friday, never today', () => {
    expect(nextFriday('2026-12-16')).toBe('2026-12-18') // from a Wednesday
    expect(nextFriday('2026-12-18')).toBe('2026-12-25') // from a Friday
    expect(nextFriday('2026-12-19')).toBe('2026-12-25') // from a Saturday
  })
})
