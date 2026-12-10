import { delay, http, HttpResponse } from 'msw'
import { API_URL } from '@/lib/api'
import { MOCK_OTP } from '@/lib/config'
import { findUser, loadUsers, saveUsers } from './data/users'
import { HOTELS_PAGE_SIZE } from '@/lib/config'
import { destinations } from './data/destinations'
import { hotels, minPriceOf, originalMinPriceOf, roomPrice } from './data/hotels'
import { reviewsFor, scoresFor } from './data/reviews'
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
    type: h.type,
    maxGuests: Math.max(...h.rooms.map((r) => r.maxGuests)),
    freeCancellation: h.rooms.some((r) => r.freeCancellationHours),
  }
}

const TYPE_WORDS = {
  hotel: { en: 'hotel', ar: 'فندق' },
  resort: { en: 'resort', ar: 'منتجع' },
  lodge: { en: 'lodge', ar: 'نُزل' },
  apartment: { en: 'apartment hotel', ar: 'فندق شقق' },
}

function hotelDetails(h, index) {
  const d = destinationBySlug[h.destination]
  const byPrice = [...h.rooms].sort((a, b) => a.pricePerNight - b.pricePerNight)
  const first = byPrice[0].name
  const last = byPrice.at(-1).name
  return {
    ...hotelCard(h),
    gallery: h.gallery,
    checkIn: h.checkIn,
    checkOut: h.checkOut,
    description: {
      en: `${h.name.en} is a ${h.stars}-star ${TYPE_WORDS[h.type].en} in ${d.name.en}, ${d.country.en}. It offers ${h.rooms.length} room types, from the ${first.en} to the ${last.en}, with check-in from ${h.checkIn} and check-out until ${h.checkOut}. Guests rate it ${h.rating} out of 5 across ${h.reviewCount} reviews.`,
      ar: `${h.name.ar} ${TYPE_WORDS[h.type].ar} من فئة ${h.stars} نجوم في ${d.name.ar}، ${d.country.ar}. يضم ${h.rooms.length} أنواع من الغرف، من ${first.ar} إلى ${last.ar}، وتسجيل الوصول من الساعة ${h.checkIn} والمغادرة حتى ${h.checkOut}. يقيّمه النزلاء بـ ${h.rating} من 5 في ${h.reviewCount} تقييمًا.`,
    },
    rooms: h.rooms.map((r) => ({ ...r, price: roomPrice(h, r), originalPrice: h.discountPercent ? r.pricePerNight : null })),
    scores: scoresFor(h),
    reviews: reviewsFor(h, index),
  }
}

/** Amenity filters; freeCancellation is a room policy, not an amenity. */
function hasFeature(h, key) {
  if (key === 'freeCancellation') return h.rooms.some((r) => r.freeCancellationHours)
  return h.amenities.includes(key)
}

const count = (list, keyOf) =>
  list.reduce((acc, h) => {
    for (const k of [keyOf(h)].flat()) acc[k] = (acc[k] ?? 0) + 1
    return acc
  }, {})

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
    const stars = p.get('stars')?.split(',').filter(Boolean).map(Number)
    const types = p.get('type')?.split(',').filter(Boolean)
    const features = p.get('amenities')?.split(',').filter(Boolean)
    const minPrice = Number(p.get('minPrice')) || 0
    const maxPrice = Number(p.get('maxPrice')) || Infinity
    const tag = p.get('tag')
    const destination = p.get('destination')
    const category = p.get('category')

    // Facet counts use the place filters only, so they stay put while the visitor ticks boxes.
    const inPlace = hotels.filter((h) => {
      if (destination && h.destination !== destination) return false
      if (category && !destinationBySlug[h.destination].categories.includes(category)) return false
      if (q && !matches(h.name, q) && !matches(destinationBySlug[h.destination].name, q)) return false
      return true
    })

    let list = inPlace.filter((h) => {
      const price = minPriceOf(h)
      if (stars?.length && !stars.includes(h.stars)) return false
      if (types?.length && !types.includes(h.type)) return false
      if (features?.length && !features.every((f) => hasFeature(h, f))) return false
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
      facets: {
        types: count(inPlace, (h) => h.type),
        stars: count(inPlace, (h) => h.stars),
        amenities: count(inPlace, (h) => [...h.amenities, ...(hasFeature(h, 'freeCancellation') ? ['freeCancellation'] : [])]),
      },
    })
  }),

  http.get(url('/hotels/:id'), async ({ params }) => {
    await latency()
    const index = hotels.findIndex((h) => h.id === params.id)
    if (index < 0) return HttpResponse.json({ message: 'Hotel not found' }, { status: 404 })
    return HttpResponse.json(hotelDetails(hotels[index], index))
  }),

  // Same destination first, then hotels in destinations of the same kind.
  http.get(url('/hotels/:id/similar'), async ({ params }) => {
    await latency()
    const hotel = hotels.find((h) => h.id === params.id)
    if (!hotel) return HttpResponse.json([], { status: 404 })
    const kinds = destinationBySlug[hotel.destination].categories
    const score = (h) => (h.destination === hotel.destination ? 2 : 0) + (destinationBySlug[h.destination].categories.some((c) => kinds.includes(c)) ? 1 : 0)
    const list = hotels.filter((h) => h.id !== hotel.id).sort((a, b) => score(b) - score(a) || b.rating - a.rating)
    return HttpResponse.json(list.slice(0, 8).map(hotelCard))
  }),

  http.get(url('/testimonials'), async () => {
    await latency()
    return HttpResponse.json(testimonials)
  }),

  // Passwordless sign-in: send a one-time code. In the mock every code is MOCK_OTP (123456).
  // body: { channel: 'email' | 'phone', value, intent: 'login' | 'register' }
  http.post(url('/auth/otp'), async ({ request }) => {
    await latency()
    const { channel, value, intent } = await request.json()
    const user = findUser(channel, value)
    if (intent === 'login' && !user) return HttpResponse.json({ code: 'NO_ACCOUNT', message: 'No account found' }, { status: 404 })
    if (intent === 'register' && user) return HttpResponse.json({ code: 'ACCOUNT_EXISTS', message: 'Account already exists' }, { status: 409 })
    return HttpResponse.json({ sent: true, expiresIn: 300 })
  }),

  // body: { channel, value, code, intent, profile?: { name, email, phone } }
  http.post(url('/auth/verify'), async ({ request }) => {
    await latency()
    const { channel, value, code, intent, profile } = await request.json()
    if (code !== MOCK_OTP) return HttpResponse.json({ code: 'INVALID_CODE', message: 'Invalid code' }, { status: 400 })
    let user = findUser(channel, value)
    if (intent === 'register' && !user) {
      user = { id: `u${Date.now()}`, name: profile.name, email: profile.email || null, phone: profile.phone || null, avatar: null }
      saveUsers([...loadUsers(), user])
    }
    if (!user) return HttpResponse.json({ code: 'NO_ACCOUNT', message: 'No account found' }, { status: 404 })
    return HttpResponse.json({ user, token: `mock-${user.id}` })
  }),
]
