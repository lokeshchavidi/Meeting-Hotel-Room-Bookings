import { HERO_IMAGE, HOTEL } from '../data/roomPresentation'

/** Set on Render: VITE_SITE_URL=https://your-frontend.onrender.com */
export const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://steins-frontend.onrender.com').replace(
  /\/$/,
  '',
)

export const DEFAULT_SEO = {
  siteName: `${HOTEL.name} Meeting Suites`,
  title: `${HOTEL.name} — Luxury Meeting Suites & Boardrooms`,
  description:
    'Book private meeting suites at Steins. Clash-free room booking, day schedules, and premium hospitality for teams — open 09:00–19:00.',
  image: HERO_IMAGE,
  keywords:
    'meeting rooms, boardroom booking, conference suite, Steins hotel, private meeting space, book meeting room',
}

export function absoluteUrl(path = '/') {
  if (!path) return SITE_URL
  if (path.startsWith('http')) return path
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`
}
