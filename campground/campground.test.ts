/** Checks this campground's own data, so a mistake in it shows up before a guest sees it. */
import { describe, expect, it } from 'vitest'
import { AREAS, KINDS, SITES } from './areas'
import map from './art/map.svg?raw'
import { AREA_IMAGES } from './images'

describe('campground data', () => {
  it('gives every site its own ID', () => {
    expect(new Set(SITES.map((site) => site.id)).size).toBe(SITES.length)
  })

  it('places every site inside the map picture', () => {
    const [, width, height] = map.match(/viewBox="0 0 (\d+) (\d+)"/)!.map(Number)
    const outside = SITES.filter(
      ({ x, y, pad }) =>
        x < pad.width / 2 ||
        y < pad.height / 2 ||
        x > width! - pad.width / 2 ||
        y > height! - pad.height / 2,
    )
    expect(outside.map((site) => site.id)).toEqual([])
  })

  it('states a longest camper exactly for the sites that take one', () => {
    const wrong = SITES.filter(
      (site) =>
        KINDS[site.kind as keyof typeof KINDS].takesCamper !== (site.maxLength !== undefined),
    )
    expect(wrong.map((site) => site.id)).toEqual([])
  })

  it('has a picture for every area', () => {
    expect(AREAS.filter((area) => !AREA_IMAGES[area.id])).toEqual([])
  })
})
