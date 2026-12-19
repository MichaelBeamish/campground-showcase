/** The guest's filters. The choices come from the campground's own sites, so a new feature needs no code here. */
import type { LocationQuery } from 'vue-router'
import type { Site } from '../shared/sites'

/** `all`: a site needs every chosen feature (50 amp and sewer). `any`: one is enough (gravel or paved). */
const GROUPS = {
  area: { label: 'Area', needs: 'any' },
  hookups: { label: 'Hookups', needs: 'all' },
  access: { label: 'Parking', needs: 'any' },
  surface: { label: 'Surface', needs: 'any' },
  kind: { label: 'Site type', needs: 'any' },
} as const

export type Group = keyof typeof GROUPS
export type Filters = Record<Group, string[]> & { maxRate: number | null }

const GROUP_IDS = Object.keys(GROUPS) as Group[]
export const NO_HOOKUPS = 'No hookups'
export const NO_FILTERS: Filters = {
  area: [],
  hookups: [],
  access: [],
  surface: [],
  kind: [],
  maxRate: null,
}

function features(site: Site, group: Group): string[] {
  if (group === 'hookups') return site.hookups.length ? site.hookups : [NO_HOOKUPS]
  if (group === 'area') return [site.areaName]
  if (group === 'kind') return [site.kindLabel]
  return site[group] ? [site[group]] : []
}

export function matchesFilters(site: Site, filters: Filters): boolean {
  if (filters.maxRate !== null && site.rate > filters.maxRate) return false
  return GROUP_IDS.every((group) => {
    const wanted = filters[group]
    const has = features(site, group)
    if (!wanted.length) return true
    return GROUPS[group].needs === 'all'
      ? wanted.every((feature) => has.includes(feature))
      : wanted.some((feature) => has.includes(feature))
  })
}

/** Turns one choice on or off. "No hookups" and the hookups rule each other out. */
export function toggle(filters: Filters, group: Group, choice: string): Filters {
  const current = filters[group]
  if (current.includes(choice)) {
    return { ...filters, [group]: current.filter((item) => item !== choice) }
  }
  const keep =
    group === 'hookups'
      ? current.filter((item) => (item === NO_HOOKUPS) === (choice === NO_HOOKUPS))
      : current
  return { ...filters, [group]: [...keep, choice] }
}

/** Every choice, with how many of the given sites it would leave alongside the other filters. */
export function filterChoices(allSites: Site[], candidates: Site[], filters: Filters) {
  return GROUP_IDS.map((group) => ({
    id: group,
    label: GROUPS[group].label,
    choices: [...new Set(allSites.flatMap((site) => features(site, group)))].map((choice) => {
      const on = filters[group].includes(choice)
      // In an "any" group, count the choice alone: adding gravel to paved widens the search.
      const alone = { ...filters, [group]: [choice] }
      const tried =
        GROUPS[group].needs === 'any' ? alone : on ? filters : toggle(filters, group, choice)
      return {
        value: choice,
        on,
        count: candidates.filter((site) => matchesFilters(site, tried)).length,
      }
    }),
  })).filter((group) => group.choices.length > 1)
}

export function countFilters(filters: Filters): number {
  return (
    GROUP_IDS.reduce((sum, group) => sum + filters[group].length, 0) +
    (filters.maxRate === null ? 0 : 1)
  )
}

export function readFilters(query: LocationQuery): Filters {
  const list = (value: unknown) =>
    typeof value === 'string' ? value.split(',').filter(Boolean) : []
  const maxRate = Number(query.maxRate)
  return {
    area: list(query.area),
    hookups: list(query.hookups),
    access: list(query.access),
    surface: list(query.surface),
    kind: list(query.kind),
    maxRate: maxRate > 0 ? maxRate : null,
  }
}

export function writeFilters(filters: Filters): Record<string, string> {
  const query: Record<string, string> = {}
  for (const group of GROUP_IDS) if (filters[group].length) query[group] = filters[group].join(',')
  if (filters.maxRate !== null) query.maxRate = String(filters.maxRate)
  return query
}
