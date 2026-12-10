import { delay, http, HttpResponse } from 'msw'
import { API_URL } from '@/lib/api'
import { HOTELS_PAGE_SIZE } from '@/lib/config'
import { destinations } from './data/destinations'
import { hotels, minPriceOf, originalMinPriceOf } from './data/hotels'
import { testimonials } from './data/testimonials'

const url = (path) => `${API_URL}${path}`

/** 300–1000 ms, as the requirements doc asks, so loading states are visible. */
export const latency = () => delay(300 + Math.random() * 700)

const destinationBySlug = Object.fromEntries(destinations.map((d) => [d.slug, d]))

const matches = (text, q) => text.en.toLowerCase().includes(q) || text.ar.includes(q)

function destinationSummary(d) {
  const list = hotels.filter((h) => h.destination === d.slug)
  return {
    slug: d.slug,
    name: d.name,
    country: d.country,
    image: d.image,
    categories: d.categories,
    vibes: d.vibes,
    hotelCount: list.length,
    priceFrom: list.length ? Math.min(...list.map(minPriceOf)) : null,
  }
}

function hotelCard(h) {
  const d = destinationBySlug[h.destination]
  return {
    id: h.id,
    name: h.name,
    destination: { slug: d.slug, name: d.name, country: d.country },
    stars: h.stars,
    rating: h.rating,
    reviewCount: h.reviewCount,
    image: h.cover,
    priceFrom: minPriceOf(h),
    originalPrice: h.discountPercent ? originalMinPriceOf(h) : null,
    discountPercent: h.discountPercent,
    roomsLeft: h.rooms.reduce((sum, r) => sum + r.available, 0),
    amenities: h.amenities,
  }
}

const SORTS = {
  recommended: (a, b) => b.rating * Math.log(b.reviewCount) - a.rating * Math.log(a.reviewCount),
  priceAsc: (a, b) => minPriceOf(a) - minPriceOf(b),
  priceDesc: (a, b) => minPriceOf(b) - minPriceOf(a),
  rating: (a, b) => b.rating - a.rating,
}

export const handlers = [
  http.get(url('/health'), async () => {
    await latency()
    return HttpResponse.json({ ok: true })
  }),

  // ?category=beach
  http.get(url('/destinations'), async ({ request }) => {
    await latency()
    const category = new URL(request.url).searchParams.get('category')
    const list = destinations.filter((d) => !category || d.categories.includes(category))
    return HttpResponse.json(list.map(destinationSummary))
  }),

  // Autocomplete for the search bar: ?q=hur
  http.get(url('/search/suggest'), async ({ request }) => {
    await delay(150)
    const q = (new URL(request.url).searchParams.get('q') ?? '').trim().toLowerCase()
    if (!q) return HttpResponse.json({ destinations: destinations.slice(0, 5).map(destinationSummary), hotels: [] })
    return HttpResponse.json({
      destinations: destinations.filter((d) => matches(d.name, q)).slice(0, 5).map(destinationSummary),
      hotels: hotels.filter((h) => matches(h.name, q)).slice(0, 5).map(hotelCard),
    })
  }),

  // ?destination=&q=&tag=deals|recommended&stars=4,5&minPrice=&maxPrice=&sort=&page=&pageSize=
  http.get(url('/hotels'), async ({ request }) => {
    await latency()
    const p = new URL(request.url).searchParams
    const q = (p.get('q') ?? '').trim().toLowerCase()
    const stars = p.get('stars')?.split(',').map(Number)
    const minPrice = Number(p.get('minPrice')) || 0
    const maxPrice = Number(p.get('maxPrice')) || Infinity
    const tag = p.get('tag')
    const destination = p.get('destination')
    const category = p.get('category')

    let list = hotels.filter((h) => {
      const price = minPriceOf(h)
      if (destination && h.destination !== destination) return false
      if (category && !destinationBySlug[h.destination].categories.includes(category)) return false
      if (q && !matches(h.name, q) && !matches(destinationBySlug[h.destination].name, q)) return false
      if (stars?.length && !stars.includes(h.stars)) return false
      if (price < minPrice || price > maxPrice) return false
      if (tag === 'deals' && !h.discountPercent) return false
      if (tag === 'recommended' && !h.recommended) return false
      return true
    })
    list = [...list].sort(SORTS[p.get('sort')] ?? SORTS.recommended)

    const pageSize = Number(p.get('pageSize')) || HOTELS_PAGE_SIZE
    const page = Math.max(1, Number(p.get('page')) || 1)
    return HttpResponse.json({
      items: list.slice((page - 1) * pageSize, page * pageSize).map(hotelCard),
      total: list.length,
      page,
      pageSize,
    })
  }),

  http.get(url('/testimonials'), async () => {
    await latency()
    return HttpResponse.json(testimonials)
  }),
]
