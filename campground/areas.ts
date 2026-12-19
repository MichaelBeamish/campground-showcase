/**
 * The campground's sites, grouped into areas. A site has its area's features unless it states its own.
 * `x`, `y` and `turn` place it on the map picture (art/map.svg), in that picture's units.
 */
import { listSites, type Area, type Kind } from '../shared/sites'

/** The kinds of site. For cabins, add `cabin: { label: 'Cabin', takesCamper: false }` and an area that uses it. */
export const KINDS = {
  rv: { label: 'RV site', takesCamper: true },
  tent: { label: 'Tent site', takesCamper: false },
} satisfies Record<string, Kind>

export const AREAS: Area<keyof typeof KINDS>[] = [
  {
    id: 'lakefront',
    name: 'Lakefront Tents',
    kind: 'tent',
    blurb: 'Grassy sites a few steps from the water. No hookups, just the lake.',
    rate: 32,
    hookups: [],
    surface: 'grass',
    pad: { width: 42, height: 42 },
    sites: [
      { id: 'T1', x: 70, y: 256, rate: 36 },
      { id: 'T2', x: 125, y: 256 },
      { id: 'T3', x: 180, y: 256 },
      { id: 'T4', x: 235, y: 256 },
      { id: 'T5', x: 290, y: 256 },
      { id: 'T6', x: 345, y: 256 },
      { id: 'T7', x: 400, y: 256 },
      { id: 'T8', x: 455, y: 256 },
      { id: 'T9', x: 510, y: 256 },
      { id: 'T10', x: 565, y: 256, rate: 36 },
    ],
  },
  {
    id: 'pines',
    name: 'Pine Loop',
    kind: 'rv',
    blurb: 'Shaded back-in sites under tall pines. Most have water and 30 amp power.',
    rate: 48,
    hookups: ['30 amp', 'water'],
    access: 'back-in',
    surface: 'gravel',
    maxLength: 30,
    pad: { width: 36, height: 60 },
    sites: [
      { id: 'P1', x: 500, y: 633, turn: 129, maxLength: 35 },
      { id: 'P2', x: 439, y: 681, turn: 153 },
      { id: 'P3', x: 353, y: 710, turn: 170 },
      { id: 'P4', x: 256, y: 713, turn: 5, hookups: ['30 amp'] },
      { id: 'P5', x: 166, y: 692, turn: 22, hookups: ['30 amp'] },
      { id: 'P6', x: 95, y: 649, turn: 43, hookups: ['30 amp'] },
      { id: 'P7', x: 57, y: 591, turn: 72 },
      { id: 'P8', x: 57, y: 529, turn: 108 },
      { id: 'P9', x: 95, y: 471, turn: 137 },
      { id: 'P10', x: 166, y: 428, turn: 158, maxLength: 35 },
      { id: 'P11', x: 256, y: 407, turn: 175, maxLength: 25 },
      { id: 'P12', x: 353, y: 410, turn: 10, maxLength: 25 },
      { id: 'P13', x: 439, y: 439, turn: 27 },
      { id: 'P14', x: 500, y: 487, turn: 51 },
    ],
  },
  {
    id: 'big-rigs',
    name: 'Big Rig Row',
    kind: 'rv',
    blurb: 'Long, paved pull-through sites with full hookups. No backing up.',
    rate: 72,
    hookups: ['50 amp', '30 amp', 'water', 'sewer'],
    access: 'pull-through',
    surface: 'paved',
    maxLength: 65,
    pad: { width: 34, height: 118 },
    sites: [
      { id: 'R1', x: 716, y: 535, turn: 20, maxLength: 60 },
      { id: 'R2', x: 761, y: 535, turn: 20, maxLength: 60 },
      { id: 'R3', x: 806, y: 535, turn: 20 },
      { id: 'R4', x: 851, y: 535, turn: 20 },
      { id: 'R5', x: 896, y: 535, turn: 20 },
      { id: 'R6', x: 941, y: 535, turn: 20 },
      { id: 'R7', x: 986, y: 535, turn: 20 },
      { id: 'R8', x: 1031, y: 535, turn: 20 },
      { id: 'R9', x: 1076, y: 535, turn: 20, maxLength: 70 },
      { id: 'R10', x: 1121, y: 535, turn: 20, maxLength: 70 },
    ],
  },
  {
    id: 'cove',
    name: 'Cove View',
    kind: 'rv',
    blurb: 'Our best views: full-hookup sites that back right up to the cove.',
    rate: 84,
    hookups: ['50 amp', '30 amp', 'water', 'sewer'],
    access: 'back-in',
    surface: 'gravel',
    maxLength: 40,
    pad: { width: 40, height: 64 },
    sites: [
      { id: 'C1', x: 745, y: 262 },
      { id: 'C2', x: 820, y: 262 },
      { id: 'C3', x: 895, y: 262 },
      { id: 'C4', x: 970, y: 262 },
      { id: 'C5', x: 1045, y: 262, surface: 'paved', maxLength: 45, rate: 88 },
      { id: 'C6', x: 1120, y: 262, surface: 'paved', maxLength: 45, rate: 88 },
    ],
  },
]

export const SITES = listSites(AREAS, KINDS)
