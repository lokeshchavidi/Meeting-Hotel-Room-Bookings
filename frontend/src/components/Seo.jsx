import { useEffect } from 'react'
import { absoluteUrl, DEFAULT_SEO, SITE_URL } from '../seo/site'

function upsertMeta(attr, key, content) {
  if (!content) return
  let el = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function upsertLink(rel, href) {
  if (!href) return
  let el = document.head.querySelector(`link[rel="${rel}"]`)
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', rel)
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

function upsertJsonLd(id, data) {
  let el = document.getElementById(id)
  if (!el) {
    el = document.createElement('script')
    el.type = 'application/ld+json'
    el.id = id
    document.head.appendChild(el)
  }
  el.textContent = JSON.stringify(data)
}

/**
 * Per-page SEO for public routes. App/admin pages should pass noIndex.
 */
export default function Seo({
  title = DEFAULT_SEO.title,
  description = DEFAULT_SEO.description,
  path = '/',
  image = DEFAULT_SEO.image,
  noIndex = false,
  jsonLd = null,
}) {
  const fullTitle = title.includes(DEFAULT_SEO.siteName) || title.includes('Steins')
    ? title
    : `${title} | ${DEFAULT_SEO.siteName}`
  const url = absoluteUrl(path)

  useEffect(() => {
    document.title = fullTitle
    document.documentElement.lang = 'en'

    upsertMeta('name', 'description', description)
    upsertMeta('name', 'keywords', DEFAULT_SEO.keywords)
    upsertMeta('name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow')
    upsertMeta('name', 'author', DEFAULT_SEO.siteName)

    upsertMeta('property', 'og:type', 'website')
    upsertMeta('property', 'og:site_name', DEFAULT_SEO.siteName)
    upsertMeta('property', 'og:title', fullTitle)
    upsertMeta('property', 'og:description', description)
    upsertMeta('property', 'og:url', url)
    upsertMeta('property', 'og:image', image)
    upsertMeta('property', 'og:locale', 'en_US')

    upsertMeta('name', 'twitter:card', 'summary_large_image')
    upsertMeta('name', 'twitter:title', fullTitle)
    upsertMeta('name', 'twitter:description', description)
    upsertMeta('name', 'twitter:image', image)

    upsertLink('canonical', url)

    if (jsonLd) {
      upsertJsonLd('seo-jsonld', jsonLd)
    }

    return () => {
      const script = document.getElementById('seo-jsonld')
      if (script && jsonLd) script.remove()
    }
  }, [fullTitle, description, url, image, noIndex, jsonLd])

  return null
}

export function hotelJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'LodgingBusiness',
    name: DEFAULT_SEO.siteName,
    description: DEFAULT_SEO.description,
    url: SITE_URL,
    image: DEFAULT_SEO.image,
    telephone: '+91-0000000000',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '12 Grand Avenue',
      addressLocality: 'City',
      addressCountry: 'IN',
    },
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      opens: '09:00',
      closes: '19:00',
    },
    priceRange: '$$',
  }
}
