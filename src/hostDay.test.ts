import { describe, expect, it } from 'vitest'
import type { Reservation } from '../shared/reservation'
import { siteDay, todayAt } from './hostDay'

const TODAY = '2027-06-10'
const stay = (
  id: string,
  arrive: string,
  depart: string,
  status: Reservation['status'],
  siteId = 'A1',
) => ({ id, arrive, depart, status, siteId }) as Reservation
const ids = (stays: Reservation[]) => stays.map((item) => item.id)

describe('todayAt', () => {
  it('sorts today into arriving, leaving and tonight', () => {
    const day = todayAt(
      [
        stay('arrives', '2027-06-10', '2027-06-12', 'booked'),
        stay('leaves', '2027-06-08', '2027-06-10', 'checked-in'),
        stay('stays', '2027-06-09', '2027-06-11', 'checked-in'),
        stay('later', '2027-06-11', '2027-06-12', 'booked'),
        stay('cancelled', '2027-06-10', '2027-06-12', 'cancelled'),
      ],
      TODAY,
    )
    expect(ids(day.arriving)).toEqual(['arrives'])
    expect(ids(day.leaving)).toEqual(['leaves'])
    expect(ids(day.tonight)).toEqual(['stays', 'arrives'])
    expect(day.overdue).toEqual([])
  })

  it('marks people who should have come or gone, as in a copy made days ago', () => {
    const day = todayAt(
      [
        stay('never came', '2027-06-08', '2027-06-10', 'booked'),
        stay('never left', '2027-06-05', '2027-06-09', 'checked-in'),
        stay('done', '2027-06-05', '2027-06-09', 'checked-out'),
      ],
      TODAY,
    )
    expect(ids(day.overdue)).toEqual(['never left', 'never came'])
    expect(day.leaving).toEqual([])
    // Still on the site, so it isn't free tonight.
    expect(ids(day.tonight)).toEqual(['never left'])
  })
})

describe('siteDay', () => {
  const STAYS = [
    stay('first', '2027-06-08', '2027-06-10', 'checked-in'),
    stay('second', '2027-06-10', '2027-06-13', 'booked'),
    stay('other site', '2027-06-13', '2027-06-14', 'booked', 'B2'),
  ]
  const look = (day: string) => siteDay(STAYS, 'A1', day, '2027-06-07').look

  it('tells the days of a stay apart', () => {
    expect(look('2027-06-07')).toBe('open')
    expect(look('2027-06-08')).toBe('arriving')
    expect(look('2027-06-09')).toBe('staying')
    expect(look('2027-06-10')).toBe('changeover')
    expect(look('2027-06-13')).toBe('leaving')
  })

  it('knows who is there and who is next', () => {
    const day = siteDay(STAYS, 'A1', '2027-06-09', '2027-06-07')
    expect(day.tonight?.id).toBe('first')
    expect(day.next?.id).toBe('second')
    expect(siteDay(STAYS, 'A1', '2027-06-10', '2027-06-07').leaving?.id).toBe('first')
  })

  it('shows a guest who never left as still there, until today', () => {
    const stays = [stay('never left', '2027-06-05', '2027-06-08', 'checked-in')]
    const looks = ['2027-06-07', '2027-06-08', '2027-06-10', '2027-06-11'].map(
      (day) => siteDay(stays, 'A1', day, TODAY).look,
    )
    expect(looks).toEqual(['staying', 'overdue', 'overdue', 'open'])
  })

  it('never says that a guest who did not come is staying or leaving', () => {
    const stays = [stay('never came', '2027-06-08', '2027-06-10', 'booked')]
    expect(siteDay(stays, 'A1', '2027-06-09', TODAY).look).toBe('overdue')
    expect(siteDay(stays, 'A1', '2027-06-10', TODAY).look).toBe('open')
  })

  it('keeps both guests when one has not left and the next arrives', () => {
    const stays = [
      stay('never left', '2027-06-05', '2027-06-08', 'checked-in'),
      stay('arrives', '2027-06-10', '2027-06-12', 'booked'),
    ]
    const day = siteDay(stays, 'A1', TODAY, TODAY)
    expect([day.look, day.overdue?.id, day.tonight?.id]).toEqual([
      'overdue',
      'never left',
      'arrives',
    ])
  })

  it('shows a guest who came and went today as leaving, not arriving', () => {
    const stays = [stay('brief', TODAY, '2027-06-11', 'checked-out')]
    const day = siteDay(stays, 'A1', TODAY, TODAY)
    expect([day.look, day.leaving?.id, day.tonight]).toEqual(['leaving', 'brief', undefined])
    expect(todayAt(stays, TODAY)).toMatchObject({ tonight: [], taken: 1 })
  })
})
