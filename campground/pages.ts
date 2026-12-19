/** The campground's plain text pages. Each one gets an address and a place in the menu, in this order. */
import type { Picture } from '../shared/picture'
import { CAMPGROUND } from './details'
import { AREA_IMAGES } from './images'

export type InfoPage = {
  path: string
  title: string
  intro: string
  picture?: Picture
  groups: { title: string; items: { title: string; text: string }[] }[]
}

export const INFO_PAGES: InfoPage[] = [
  {
    path: '/amenities',
    title: 'Amenities',
    intro: 'The basics, kept clean and in good repair, all a short walk from your site.',
    picture: AREA_IMAGES.pines,
    groups: [
      {
        title: 'At your site',
        items: [
          { title: 'Fire ring and picnic table', text: 'One of each on every site.' },
          {
            title: 'Hookups',
            text: 'Water, sewer and power, depending on the site. The map lets you filter by what you need.',
          },
          { title: 'Level pads', text: 'Paved or gravel for campers, and flat grass for tents.' },
        ],
      },
      {
        title: 'Around the campground',
        items: [
          {
            title: 'Showers and restrooms',
            text: 'A heated bathhouse with hot water, open day and night.',
          },
          {
            title: 'Beach and dock',
            text: 'A sandy beach, a swimming area and a dock for small boats.',
          },
          {
            title: 'Playground',
            text: 'Swings beside the Pine Loop, in view of the nearby sites.',
          },
          { title: 'Office', text: 'Firewood, ice, maps and a friendly face, from 8 am to 8 pm.' },
        ],
      },
    ],
  },
  {
    path: '/things-to-do',
    title: 'Things to Do',
    intro: 'Fill the whole day, or do nothing at all. Both are popular here.',
    picture: AREA_IMAGES.lakefront,
    groups: [
      {
        title: 'On the water',
        items: [
          { title: 'Swim', text: 'The swimming area is shallow and sandy. There is no lifeguard.' },
          {
            title: 'Paddle',
            text: 'Borrow a canoe from the dock. Life jackets are in the shed beside it.',
          },
          { title: 'Fish', text: 'Perch and bass bite best from the dock, early and late.' },
        ],
      },
      {
        title: 'On land',
        items: [
          {
            title: 'Walk the shore',
            text: 'An easy two-mile path follows the lake through the pines.',
          },
          {
            title: 'Watch the stars',
            text: 'Lights go low at ten, and the beach has the widest sky.',
          },
          {
            title: 'Saturday campfire',
            text: 'Everyone is welcome at the beach at dusk. Bring a chair.',
          },
        ],
      },
    ],
  },
  {
    path: '/rules',
    title: 'Rules & FAQ',
    intro: 'A few rules keep the campground quiet and safe. Not sure about something? Ask us.',
    groups: [
      {
        title: 'Rules',
        items: [
          { title: 'Quiet hours', text: 'From 10 pm to 7 am. Please turn generators off too.' },
          {
            title: 'Campfires',
            text: 'Only in the fire rings. Put them out before you sleep or leave.',
          },
          {
            title: 'Pets',
            text: 'Welcome on a leash, but not on the beach. Please clean up after them.',
          },
          { title: 'Speed limit', text: 'Five miles an hour. Children are playing.' },
        ],
      },
      {
        title: 'Questions',
        items: [
          {
            title: 'When can I arrive and leave?',
            text: `Check-in starts at ${CAMPGROUND.checkIn}, and check-out is by ${CAMPGROUND.checkOut}.`,
          },
          {
            title: 'Will my camper fit?',
            text: 'Enter its length when you search. Sites that are too short will not be offered.',
          },
          {
            title: 'Can I book more than one site?',
            text: 'Yes. Add each one to your cart, with its own dates if you like, and check out once.',
          },
          {
            title: 'How do I change or cancel a booking?',
            text: `Call the office at ${CAMPGROUND.phone} with your confirmation number.`,
          },
        ],
      },
    ],
  },
]
