import { describe, expect, it } from 'vitest'
import type { Reservation } from '../shared/reservation'
import { findGuests, findStays, listGuests } from './hostSearch'

const stay = (id: string, more: Partial<Reservation>) =>
  ({
    id,
    code: `CODE${id}`,
    siteId: 'A1',
    arrive: '2027-06-10',
    status: 'booked',
    guestName: 'Ava Brooks',
    email: 'ava@example.com',
    phone: '(555) 555-0101',
    notes: '',
    ...more,
  }) as Reservation
const STAYS = [
  stay('1', { status: 'checked-out', arrive: '2027-05-01', notes: 'Two dogs' }),
  stay('2', {
    status: 'checked-out',
    arrive: '2027-05-20',
    guestName: 'Ben Holt',
    email: 'ben@example.com',
  }),
  stay('3', { arrive: '2027-06-20', email: 'AVA@example.com', phone: '(555) 555-0177' }),
  stay('4', { siteId: 'B2' }),
  stay('5', { status: 'checked-in', guestName: 'Cy Tran', email: 'cy@example.com' }),
]
const ids = (stays: Reservation[]) => stays.map((item) => item.id).join('')

describe('findStays', () => {
  it('puts who is here first, then who comes soonest, then who left last', () => {
    expect(ids(findStays(STAYS, '', null))).toBe('54321')
  })

  it('searches name, site and code, and can keep one status', () => {
    expect(ids(findStays(STAYS, 'brooks', null))).toBe('431')
    expect(ids(findStays(STAYS, 'ava b2', null))).toBe('4')
    expect(ids(findStays(STAYS, 'code5', null))).toBe('5')
    expect(ids(findStays(STAYS, 'ava', 'booked'))).toBe('43')
  })
})

describe('guests', () => {
  const guests = listGuests(STAYS)

  it('are one per email, with the details of their latest stay', () => {
    expect(guests.map((guest) => guest.name)).toEqual(['Ava Brooks', 'Ben Holt', 'Cy Tran'])
    expect(ids(guests[0]!.stays)).toBe('341')
    expect(guests[0]).toMatchObject({ phone: '(555) 555-0177', notes: 'Two dogs' })
  })

  it('can be found by name, email or phone, however the number is typed', () => {
    const found = (search: string) => findGuests(guests, search).map((guest) => guest.name)
    expect(found('holt')).toEqual(['Ben Holt'])
    expect(found('cy@')).toEqual(['Cy Tran'])
    for (const phone of ['5555550177', '555-0177', '(555) 555-0177']) {
      expect(found(phone)).toEqual(['Ava Brooks'])
    }
  })
})
