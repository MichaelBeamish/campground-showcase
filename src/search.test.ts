import { describe, expect, it } from 'vitest'
import { readSearch, writeSearch } from './search'

const TODAY = '2026-12-18' // a Friday

describe('search in the page address', () => {
  it('starts with next weekend and no camper', () => {
    expect(readSearch({}, TODAY)).toEqual({
      arrive: '2026-12-25',
      depart: '2026-12-27',
      length: null,
    })
  })

  it('survives a round trip', () => {
    const search = { arrive: '2027-06-01', depart: '2027-06-05', length: 32 }
    expect(readSearch(writeSearch(search), TODAY)).toEqual(search)
  })

  it('repairs dates that are past, backwards or nonsense', () => {
    const past = readSearch({ arrive: '2020-01-01', depart: '2020-01-03' }, TODAY)
    expect(past.arrive).toBe('2026-12-25')
    expect(readSearch({ arrive: '2027-06-05', depart: '2027-06-01' }, TODAY).depart).toBe(
      '2027-06-07',
    )
    expect(readSearch({ arrive: '2027-02-30' }, TODAY).arrive).toBe('2026-12-25')
    expect(readSearch({ arrive: '2027-99-99', length: '-4' }, TODAY)).toMatchObject({
      arrive: '2026-12-25',
      length: null,
    })
  })
})
