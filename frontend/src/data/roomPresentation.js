const GALLERY = [
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1600&q=80',
  'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1600&q=80',
  'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1600&q=80',
  'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1600&q=80',
  'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1600&q=80',
  'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?auto=format&fit=crop&w=1600&q=80',
]

const AMENITY_POOL = [
  'High-speed Wi‑Fi',
  '4K display',
  'Video conferencing',
  'Natural light',
  'Climate control',
  'Premium seating',
  'Catering ready',
  'Whiteboard wall',
  'Privacy glass',
  'Sound isolation',
]

const DESCRIPTIONS = [
  'An intimate suite finished in oak and linen, ideal for focused discussions and private client meetings.',
  'A luminous boardroom with city views, crafted for leadership sessions and formal presentations.',
  'A calm harbor-facing room with soft neutrals and flexible seating for creative workshops.',
  'A grand gathering space with refined lighting and AV, suited to keynotes and larger briefings.',
]

export function presentRoom(room, index = 0) {
  const i = typeof index === 'number' ? index : Number(room.id || 0)
  const image = GALLERY[i % GALLERY.length]
  const gallery = [
    image,
    GALLERY[(i + 1) % GALLERY.length],
    GALLERY[(i + 2) % GALLERY.length],
  ]
  const rating = (4.6 + ((i * 7) % 4) * 0.1).toFixed(1)
  const rate = 120 + (room.capacity || 8) * 8 + (i % 3) * 25
  const amenities = AMENITY_POOL.filter((_, idx) => (i + idx) % 3 !== 0).slice(0, 6)

  return {
    ...room,
    image,
    gallery,
    rating: Number(rating),
    reviews: 18 + ((i * 13) % 40),
    rate,
    description: DESCRIPTIONS[i % DESCRIPTIONS.length],
    amenities,
    type: room.capacity >= 16 ? 'Grand Suite' : room.capacity >= 10 ? 'Boardroom' : 'Private Salon',
  }
}

export const HOTEL = {
  name: 'Steins',
  tagline: 'Private meeting suites in the heart of the city',
  hours: '09:00 — 19:00',
  address: '12 Grand Avenue',
}

export const AMENITIES = [
  { title: 'Concierge', text: 'Dedicated hosts for every booking and guest arrival.' },
  { title: 'Culinary', text: 'In-suite catering from our hotel kitchen on request.' },
  { title: 'Technology', text: 'Enterprise Wi‑Fi, displays, and seamless video link.' },
  { title: 'Wellness', text: 'Quiet lounges and refreshment service between sessions.' },
]

export const TESTIMONIALS = [
  {
    quote: 'Impeccable rooms and a booking flow that never double-books. Our clients notice.',
    name: 'Elena Marsh',
    role: 'Managing Partner',
  },
  {
    quote: 'Steins feels like a five-star hotel and works like a precise operations tool.',
    name: 'James Okonkwo',
    role: 'Head of Product',
  },
  {
    quote: 'The day schedule view alone saved our team hours of calendar chaos.',
    name: 'Priya Nair',
    role: 'Chief of Staff',
  },
]

export const HERO_IMAGE =
  'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=2000&q=80'
