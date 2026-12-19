/**
 * Every picture on the site, by the place it's used. To swap one, point it at another file:
 *   drawing (follows the theme colors):  { svg: hero, alt: '…' }   with  import hero from './art/hero.svg?raw'
 *   photo:                               { src: hero, alt: '…' }   with  import hero from './art/hero.webp'
 * An empty `alt` marks a picture as decoration, so screen readers skip it.
 */
import type { Picture } from '../shared/picture'
import bigRigs from './art/area-big-rigs.svg?raw'
import cove from './art/area-cove.svg?raw'
import lakefront from './art/area-lakefront.svg?raw'
import pines from './art/area-pines.svg?raw'
import hero from './art/hero.svg?raw'
import logo from './art/logo.svg?raw'
import map from './art/map.svg?raw'

export const IMAGES = {
  logo: { svg: logo, alt: '' },
  hero: { svg: hero, alt: '' },
  map: { svg: map, alt: '' },
  /** Beside the directions. */
  arrival: { svg: cove, alt: '' },
} satisfies Record<string, Picture>

/** One picture per area, keyed by the area's `id` in areas.ts. */
export const AREA_IMAGES: Record<string, Picture> = {
  lakefront: { svg: lakefront, alt: '' },
  pines: { svg: pines, alt: '' },
  'big-rigs': { svg: bigRigs, alt: '' },
  cove: { svg: cove, alt: '' },
}
