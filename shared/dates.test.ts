import { describe, expect, it } from 'vitest'
import { addDays, nextFriday, toDateText } from './dates'

describe('dates', () => {
  it('uses the local calendar date, even late in the evening', () => {
    expect(toDateText(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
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
