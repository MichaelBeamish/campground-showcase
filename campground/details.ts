/** Who this campground is. Everything specific to one campground lives in this folder (ADR 0004). */
export const CAMPGROUND = {
  name: 'Lantern Cove Campground',
  shortName: 'Lantern Cove',
  tagline: 'Lakeside RV and tent camping under the pines',
  intro:
    'Forty quiet sites on a spring-fed lake, with hot showers, a sandy beach and a light on at the dock.',
  phone: '(555) 555-0142',
  email: 'hello@example.com',
  address: '1 Lantern Cove Road',
  /** Decides what "today" is at the campground, wherever the visitor is. */
  timeZone: 'America/New_York',
  checkIn: '2 pm',
  checkOut: '11 am',
  directions:
    'Follow Lake Road until the pavement bends toward the water, then turn at the big brass lantern. The office is the first building on your right. Big rigs have room to turn around.',
  highlights: [
    {
      title: 'Right on the lake',
      text: 'A sandy beach, a swimming area and a dock for small boats.',
    },
    { title: 'Room for big rigs', text: 'Paved pull-through sites for campers up to 70 feet.' },
    { title: 'Hot, clean showers', text: 'A heated bathhouse in the middle of the campground.' },
    { title: 'Full hookups', text: 'Water, sewer and 50 amp power, or no hookups at all.' },
  ],
}
