import { describe, expect, it } from 'vitest'
import { actionsFor, applyAction, type Reservation } from './reservation'

const TODAY = '2027-06-10'
const stay = (status: Reservation['status'], arrive: string, depart: string) => ({
  status,
  arrive,
  depart,
})

describe('actionsFor', () => {
  it('only offers check-in while the stay is on', () => {
    expect(actionsFor(stay('booked', '2027-06-10', '2027-06-12'), TODAY)).toContain('check-in')
    expect(actionsFor(stay('booked', '2027-06-08', '2027-06-11'), TODAY)).toContain('check-in')
    expect(actionsFor(stay('booked', '2027-06-11', '2027-06-12'), TODAY)).toEqual(['cancel'])
    expect(actionsFor(stay('booked', '2027-06-08', '2027-06-10'), TODAY)).toEqual(['cancel'])
  })

  it('offers nothing once a stay is over', () => {
    expect(actionsFor(stay('checked-in', '2027-06-08', '2027-06-12'), TODAY)).toEqual(['check-out'])
    expect(actionsFor(stay('checked-out', '2027-06-08', '2027-06-12'), TODAY)).toEqual([])
    expect(actionsFor(stay('cancelled', '2027-06-10', '2027-06-12'), TODAY)).toEqual([])
  })
})

describe('checking out', () => {
  const leave = (arrive: string, depart: string) =>
    applyAction({ arrive, depart }, 'check-out', TODAY).depart

  it('frees the nights a guest no longer uses', () => {
    expect(leave('2027-06-08', '2027-06-14')).toBe(TODAY)
    expect(leave('2027-06-10', '2027-06-14')).toBe('2027-06-11')
  })

  it('does not make a stay longer', () => {
    expect(leave('2027-06-05', '2027-06-08')).toBe('2027-06-08')
    expect(leave('2027-06-08', '2027-06-10')).toBe('2027-06-10')
  })
})
