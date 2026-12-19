import { describe, expect, it } from 'vitest'
import { fitsCamper, listSites, type Area } from './sites'

const KINDS = {
  rv: { label: 'RV site', takesCamper: true },
  cabin: { label: 'Cabin', takesCamper: false },
}
const AREAS: Area<keyof typeof KINDS>[] = [
  {
    id: 'loop',
    name: 'Loop',
    kind: 'rv',
    blurb: '',
    rate: 50,
    hookups: ['30 amp', 'water'],
    access: 'back-in',
    surface: 'gravel',
    maxLength: 30,
    pad: { width: 30, height: 60 },
    sites: [
      { id: 'A1', x: 1, y: 2 },
      { id: 'A2', x: 3, y: 4, turn: 90, rate: 60, maxLength: 40 },
    ],
  },
  {
    id: 'cabins',
    name: 'Cabins',
    kind: 'cabin',
    blurb: '',
    rate: 120,
    hookups: [],
    pad: { width: 40, height: 40 },
    sites: [{ id: 'K1', x: 5, y: 6 }],
  },
]
const [a1, a2, cabin] = listSites(AREAS, KINDS)

describe('listSites', () => {
  it("gives a site its area's features, unless it states its own", () => {
    expect(a1).toMatchObject({ id: 'A1', rate: 50, maxLength: 30, turn: 0, areaName: 'Loop' })
    expect(a2).toMatchObject({ id: 'A2', rate: 60, maxLength: 40, turn: 90, access: 'back-in' })
  })

  it('takes a new kind of site, such as a cabin, as data alone', () => {
    expect(cabin).toMatchObject({ id: 'K1', kindLabel: 'Cabin', rate: 120 })
  })
})

describe('fitsCamper', () => {
  it('allows a camper up to the exact length', () => {
    expect(fitsCamper(a1!, 30)).toBe(true)
    expect(fitsCamper(a1!, 31)).toBe(false)
  })

  it('never puts a camper on a site that takes none', () => {
    expect(fitsCamper(cabin!, 10)).toBe(false)
  })

  it('allows every site when no length is given', () => {
    expect(fitsCamper(cabin!, null)).toBe(true)
  })
})
