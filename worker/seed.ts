/** Makes up the sample guests and stays for a demo copy, always dated around today. Nobody here is real. */
import { addDays, nightsBetween } from '../shared/dates'
import { fitsCamper, type Site } from '../shared/sites'
import { makeCode } from './booking'
import type { guests, reservations } from './db/schema'

type Guest = Omit<typeof guests.$inferInsert, 'demoId'>
type Reservation = Omit<typeof reservations.$inferInsert, 'demoId'>

const SEED = {
  /** Same number, same campground: every copy starts out alike. */
  random: 7,
  tentGuests: 15,
  camperGuests: 45,
  /** Stays added to each site before and after today, with gaps of up to `maxGap` nights. */
  staysBefore: 1,
  staysAfter: 2,
  maxGap: 8,
  cancelled: 5,
}

const FIRST =
  'Ava Ben Carla Dev Elena Frank Grace Hank Iris Jonah Kim Luis Mona Nate Olga Pete Quinn Rosa Sam Tess'
const LAST =
  'Abbott Brooks Castillo Dunn Ellis Foster Garza Holt Ingram Jensen Kowalski Lund Mercer Novak Ortiz Patel Reyes Shaw Tran Walsh'
const CITIES = [
  'Ann Arbor, MI',
  'Columbus, OH',
  'Madison, WI',
  'Fort Wayne, IN',
  'Erie, PA',
  'Duluth, MN',
  'Peoria, IL',
  'Buffalo, NY',
]
const CAMPER_LENGTHS = [18, 21, 24, 25, 27, 28, 30, 32, 35, 38, 40, 45]
const NOTES = [
  'Prefers a shady site.',
  'Traveling with two dogs.',
  'Arrives late, usually after 8 pm.',
  'Celebrating an anniversary.',
]
const NIGHTS = [1, 2, 2, 3, 3, 4, 5, 7]

/** A small repeatable random number generator (mulberry32). Math.random can't be given a seed. */
function randomFrom(seed: number): () => number {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function makeSeed(today: string, sites: Site[]) {
  const random = randomFrom(SEED.random)
  const codeRandom = randomFrom(SEED.random)
  const whole = (min: number, max: number) => min + Math.floor(random() * (max - min + 1))
  const pick = <T>(items: T[]) => items[whole(0, items.length - 1)]!
  const shuffle = <T>(items: T[]) =>
    items
      .map((item) => ({ item, order: random() }))
      .sort((a, b) => a.order - b.order)
      .map(({ item }) => item)

  const lastNames = LAST.split(' ')
  const names = shuffle(
    FIRST.split(' ').flatMap((first) => lastNames.map((last) => `${first} ${last}`)),
  )
  const people: Guest[] = names
    .slice(0, SEED.tentGuests + SEED.camperGuests)
    .map((name, index) => ({
      id: crypto.randomUUID(),
      name,
      email: `${name.toLowerCase().replace(' ', '.')}@example.com`,
      phone: `(555) 555-01${String(index).padStart(2, '0')}`,
      city: pick(CITIES),
      camperLength: index < SEED.tentGuests ? null : pick(CAMPER_LENGTHS),
      notes: index % 5 === 0 ? pick(NOTES) : '',
    }))

  const stays: Reservation[] = []

  /** Books the stay for someone whose camper fits and who isn't already somewhere else. */
  function book(site: Site, arrive: string, depart: string, cancelled = false) {
    // Starting at a random person is as good as shuffling here, and far less work.
    const start = whole(0, people.length - 1)
    const guest = [...people.slice(start), ...people.slice(0, start)].find(
      (person) =>
        (site.maxLength === undefined
          ? !person.camperLength
          : !!person.camperLength && fitsCamper(site, person.camperLength)) &&
        !stays.some(
          (stay) => stay.guestId === person.id && stay.arrive < depart && arrive < stay.depart,
        ),
    )
    if (!guest) return
    stays.push({
      id: crypto.randomUUID(),
      code: makeCode(codeRandom),
      guestId: guest.id,
      siteId: site.id,
      arrive,
      depart,
      status: cancelled
        ? 'cancelled'
        : depart < today
          ? 'checked-out'
          : arrive < today
            ? 'checked-in'
            : 'booked',
      total: site.rate * nightsBetween(arrive, depart),
      createdAt: new Date(Date.parse(arrive < today ? arrive : today) - whole(1, 40) * 86_400_000),
    })
  }

  shuffle(sites).forEach((site, index) => {
    // Around today, the sites take turns: leaving, arriving, both on one day, mid-stay (three), empty (two).
    let first = today
    let last = today
    const turn = index % 8
    if (turn === 0 || turn === 2) {
      first = addDays(today, -pick(NIGHTS))
      book(site, first, today)
    }
    if (turn === 1 || turn === 2) {
      last = addDays(today, pick(NIGHTS))
      book(site, today, last)
    }
    if (turn >= 3 && turn <= 5) {
      first = addDays(today, -whole(1, 3))
      last = addDays(today, whole(1, 4))
      book(site, first, last)
    }
    // An empty site stays empty tonight, so leave at least a one-night gap on each side.
    for (let i = 0; i < SEED.staysBefore; i++) {
      const depart = addDays(first, -whole(1, SEED.maxGap))
      first = addDays(depart, -pick(NIGHTS))
      book(site, first, depart)
    }
    for (let i = 0; i < SEED.staysAfter; i++) {
      const arrive = addDays(last, whole(1, SEED.maxGap))
      last = addDays(arrive, pick(NIGHTS))
      book(site, arrive, last)
    }
  })

  for (let i = 0; i < SEED.cancelled; i++) {
    const arrive = addDays(today, whole(2, 20))
    book(pick(sites), arrive, addDays(arrive, pick(NIGHTS)), true)
  }

  return { guests: people, reservations: stays }
}
