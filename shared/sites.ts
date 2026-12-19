/** What a campsite is, and the rules about sites that both the website and the API need. */

export type Hookup = '50 amp' | '30 amp' | 'water' | 'sewer'
export type Access = 'back-in' | 'pull-through'
export type Surface = 'paved' | 'gravel' | 'grass'

/** A kind of site, such as RV, tent or cabin. Kinds are data: see KINDS in campground/areas.ts. */
export type Kind = { label: string; takesCamper: boolean }

type Features = {
  /** Price per night, in whole dollars. */
  rate: number
  hookups: Hookup[]
  access?: Access
  surface?: Surface
  /** Longest camper that fits, in feet. Only for kinds that take a camper. */
  maxLength?: number
}

/** Where a site is drawn on the map: its center, in the map picture's own units, and its turn in degrees. */
type Position = { x: number; y: number; turn?: number }

/** A group of similar sites. Each site gets the area's features unless it states its own. */
export type Area<K extends string = string> = Features & {
  id: string
  name: string
  kind: K
  blurb: string
  /** Size of one site's pad on the map. */
  pad: { width: number; height: number }
  sites: ({ id: string } & Position & Partial<Features>)[]
}

export type Site = Features &
  Required<Position> & {
    id: string
    areaId: string
    areaName: string
    kind: string
    kindLabel: string
    pad: { width: number; height: number }
  }

/** Turns the areas into one flat list in which every site carries all of its own features. */
export function listSites<K extends string>(areas: Area<K>[], kinds: Record<K, Kind>): Site[] {
  return areas.flatMap((area) =>
    area.sites.map((site) => ({
      rate: area.rate,
      hookups: area.hookups,
      access: area.access,
      surface: area.surface,
      maxLength: area.maxLength,
      turn: 0,
      ...site,
      areaId: area.id,
      areaName: area.name,
      kind: area.kind,
      kindLabel: kinds[area.kind].label,
      pad: area.pad,
    })),
  )
}

/** Whether a camper of this length (feet) can park on the site. No length given means every site fits. */
export function fitsCamper(site: Pick<Site, 'maxLength'>, length: number | null): boolean {
  return length === null || (site.maxLength !== undefined && site.maxLength >= length)
}

export function lowestRate(sites: Pick<Site, 'rate'>[]): number {
  return Math.min(...sites.map((site) => site.rate))
}
