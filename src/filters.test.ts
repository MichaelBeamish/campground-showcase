import { describe, expect, it } from 'vitest'
import { AREAS, SITES } from '../campground/areas'
import {
  filterChoices,
  matchesFilters,
  NO_FILTERS,
  NO_HOOKUPS,
  readFilters,
  toggle,
  writeFilters,
  type Filters,
} from './filters'

const matching = (filters: Partial<Filters>) =>
  SITES.filter((site) => matchesFilters(site, { ...NO_FILTERS, ...filters }))

describe('filters', () => {
  it('keeps every site when nothing is chosen', () => {
    expect(matching({})).toHaveLength(SITES.length)
  })

  it('needs all chosen hookups, but any chosen surface', () => {
    const hookups = matching({ hookups: ['30 amp', 'sewer'] })
    expect(hookups.length).toBeGreaterThan(0)
    expect(hookups.every((s) => s.hookups.includes('30 amp') && s.hookups.includes('sewer'))).toBe(
      true,
    )
    expect(matching({ surface: ['paved', 'grass'] })).toHaveLength(
      matching({ surface: ['paved'] }).length + matching({ surface: ['grass'] }).length,
    )
  })

  it('combines groups and the top price', () => {
    const sites = matching({ access: ['back-in'], maxRate: 50 })
    expect(sites.length).toBeGreaterThan(0)
    expect(sites.every((site) => site.access === 'back-in' && site.rate <= 50)).toBe(true)
  })

  it('never asks for "no hookups" and a hookup at once', () => {
    const none = toggle({ ...NO_FILTERS, hookups: ['water', 'sewer'] }, 'hookups', NO_HOOKUPS)
    expect(none.hookups).toEqual([NO_HOOKUPS])
    expect(toggle(none, 'hookups', 'water').hookups).toEqual(['water'])
    expect(toggle(none, 'hookups', NO_HOOKUPS).hookups).toEqual([])
  })

  it('counts what a choice would really show', () => {
    const filters = { ...NO_FILTERS, hookups: ['water'] }
    const hookups = filterChoices(SITES, SITES, filters).find((group) => group.id === 'hookups')!
    const sewer = hookups.choices.find((choice) => choice.value === 'sewer')!
    expect(sewer.count).toBe(matching({ hookups: ['water', 'sewer'] }).length)
  })

  it('can show one area, as the cards on the home page do', () => {
    for (const { name, sites } of AREAS) {
      expect(matching(readFilters({ area: name }))).toHaveLength(sites.length)
    }
  })

  it('survives a round trip through the page address', () => {
    const filters = { ...NO_FILTERS, hookups: ['50 amp', 'water'], surface: ['paved'], maxRate: 72 }
    expect(readFilters(writeFilters(filters))).toEqual(filters)
    expect(writeFilters(NO_FILTERS)).toEqual({})
  })
})
