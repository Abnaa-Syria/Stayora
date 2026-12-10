import { delay, http, HttpResponse } from 'msw'
import { API_URL } from '@/lib/api'
import { HOTELS_PAGE_SIZE, MOCK_OTP, PRICING } from '@/lib/config'
import { nightsBetween, toIsoDate } from '@/lib/format'
import { calculatePricing } from '@/lib/pricing'
import { addOnsFor } from './data/addOns'
import { cancellationTerms } from '@/lib/cancellation'
import { deleteBookingsOf, loadBookings, newBookingId, saveBooking, updateBooking } from './data/bookings'
import { deleteUser, findUser, loadUsers, saveUsers, updateUser } from './data/users'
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

/** User id from "Authorization: Bearer mock-<id>", or null. */
function userIdOf(request) {
  const match = /^Bearer mock-(.+)$/.exec(request.headers.get('Authorization') ?? '')
  return match?.[1] ?? null
}

const fail = (status, code, message = code) => HttpResponse.json({ code, message }, { status })

/** Test card that is always declined, to try the payment error state. */
const DECLINED_CARD = '4000000000000002'

/** Prices and snapshots a booking the way the backend would: prices come from the hotel data, never from the client. */
function buildBooking({ hotel, room, stay, addOns = [], payment, guest, userId, createdAt = new Date() }) {
  const d = destinationBySlug[hotel.destination]
  const catalog = Object.fromEntries(addOnsFor(hotel, d).flatMap((g) => g.items.map((a) => [a.id, a])))
  const guests = stay.adults + stay.children
  const chosen = addOns
    .filter((a) => catalog[a.id])
    .map((a) => {
      const item = catalog[a.id]
      const quantity = item.unit === 'trip' ? undefined : Math.min(guests, Math.max(1, a.quantity ?? guests))
      return { ...item, quantity, details: item.needsFlight ? (a.details ?? null) : undefined }
    })
  const price = roomPrice(hotel, room)
  const pricing = calculatePricing({ pricePerNight: price, ...stay, guests, addOns: chosen, isMember: true })

  return {
    id: newBookingId(),
    userId,
    status: 'confirmed',
    createdAt: createdAt.toISOString(),
    hotel: { ...hotelCard(hotel), checkIn: hotel.checkIn, checkOut: hotel.checkOut },
    room: { id: room.id, name: room.name, image: room.image, price, freeCancellationHours: room.freeCancellationHours, payAtProperty: room.payAtProperty },
    stay,
    addOns: chosen.map((a, i) => ({ id: a.id, icon: a.icon, title: a.title, unit: a.unit, price: a.price, people: a.quantity ?? null, details: a.details ?? null, amount: pricing.addOnLines[i].amount })),
    pricing: { ...pricing, addOnLines: undefined, taxRate: PRICING.taxRate, discountRate: PRICING.memberDiscountRate },
    payment: {
      method: payment.method,
      status: payment.method === 'payAtProperty' ? 'due' : 'paid',
      ...(payment.method === 'card' && { brand: payment.card.brand, last4: payment.card.number.slice(-4) }),
    },
    guest,
  }
}

/** Checks a booking request. Returns { booking } or { error: [status, code] }. */
function createBooking(body, userId) {
  const hotel = hotels.find((h) => h.id === body.hotelId)
  const room = hotel?.rooms.find((r) => r.id === body.roomId)
  if (!room) return { error: [404, 'NOT_FOUND'] }

  const { checkIn, checkOut, adults, children = 0, rooms = 1, payment, guest } = body
  const today = toIsoDate(new Date())
  if (!checkIn || !checkOut || checkIn < today || nightsBetween(checkIn, checkOut) < 1) return { error: [400, 'INVALID_DATES'] }
  if (adults + children > room.maxGuests * rooms) return { error: [409, 'OVER_CAPACITY'] }
  if (rooms > room.available) return { error: [409, 'SOLD_OUT'] }
  if (!['card', 'applePay', 'payAtProperty'].includes(payment?.method)) return { error: [400, 'PAYMENT_METHOD'] }
  if (payment.method === 'payAtProperty' && !room.payAtProperty) return { error: [400, 'PAYMENT_METHOD'] }
  if (payment.method === 'card' && payment.card?.number === DECLINED_CARD) return { error: [402, 'CARD_DECLINED'] }

  const stay = { checkIn, checkOut, adults, children, rooms }
  return { booking: buildBooking({ hotel, room, stay, addOns: body.addOns, payment, guest, userId }) }
}

const SEEDED_KEY = 'stayora-mock-bookings-seeded'

/** The demo account starts with a past and a cancelled stay, so every bookings tab has an example. */
function seedDemoBookings() {
  if (localStorage.getItem(SEEDED_KEY)) return
  localStorage.setItem(SEEDED_KEY, '1')
  const day = (offset) => toIsoDate(new Date(Date.now() + offset * 86_400_000))
  const guest = { firstName: 'Demo', lastName: 'Traveler', email: 'demo@stayora.com', phone: '+966500000000', requests: null }
  const past = hotels[6]
  const cancelled = hotels[11]
  saveBooking(
    buildBooking({
      hotel: past,
      room: past.rooms[0],
      stay: { checkIn: day(-40), checkOut: day(-36), adults: 2, children: 0, rooms: 1 },
      addOns: [{ id: 'late-checkout' }],
      payment: { method: 'card', card: { number: '4242424242424242', brand: 'visa' } },
      guest,
      userId: 'u1',
      createdAt: new Date(Date.now() - 70 * 86_400_000),
    }),
  )
  const booking = buildBooking({
    hotel: cancelled,
    room: cancelled.rooms[0],
    stay: { checkIn: day(30), checkOut: day(33), adults: 2, children: 1, rooms: 1 },
    payment: { method: 'applePay' },
    guest,
    userId: 'u1',
    createdAt: new Date(Date.now() - 10 * 86_400_000),
  })
  const at = new Date(Date.now() - 8 * 86_400_000)
  const { kind, fee, refund } = cancellationTerms(booking, at)
  saveBooking({ ...booking, status: 'cancelled', cancellation: { at: at.toISOString(), reason: 'plansChanged', kind, fee, refund } })
}

const OFFER_TYPES = ['weekend', 'lastMinute', 'longStay', 'members']
const OFFER_DAYS = [3, 6, 1, 10, 2, 14, 5, 8]

/** Deals: every discounted hotel, each with a deal type and an end date. Members-only deals are locked for guests. */
function offersList(signedIn) {
  return hotels
    .filter((h) => h.discountPercent)
    .map((h, i) => ({
      id: `deal-${h.id}`,
      type: OFFER_TYPES[i % OFFER_TYPES.length],
      endsAt: new Date(Date.now() + OFFER_DAYS[i % OFFER_DAYS.length] * 86_400_000).toISOString(),
      hotel: hotelCard(h),
    }))
    .map((o) => (o.type === 'members' && !signedIn ? { ...o, locked: true } : o))
}

/** Amenity filters;/** Amenity filters; freeCancellation is a room policy, not an amenity. */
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

  // Cards for a list of ids, in that order (favorites).
  http.get(url('/hotels/lookup'), async ({ request }) => {
    await latency()
    const ids = new URL(request.url).searchParams.getAll('ids')
    return HttpResponse.json(ids.map((id) => hotels.find((h) => h.id === id)).filter(Boolean).map(hotelCard))
  }),

  http.get(url('/offers'), async ({ request }) => {
    await latency()
    const type = new URL(request.url).searchParams.get('type')
    const list = offersList(Boolean(userIdOf(request)))
    return HttpResponse.json({ items: type && type !== 'all' ? list.filter((o) => o.type === type) : list, counts: count(list, (o) => o.type) })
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

  http.get(url('/hotels/:id/add-ons'), async ({ params }) => {
    await latency()
    const hotel = hotels.find((h) => h.id === params.id)
    if (!hotel) return fail(404, 'NOT_FOUND')
    return HttpResponse.json(addOnsFor(hotel, destinationBySlug[hotel.destination]))
  }),

  // Bookings belong to the signed-in user (Authorization header).
  http.post(url('/bookings'), async ({ request }) => {
    await delay(1200 + Math.random() * 800) // payment takes a moment
    const userId = userIdOf(request)
    if (!userId) return fail(401, 'UNAUTHORIZED')
    const { booking, error } = createBooking(await request.json(), userId)
    if (error) return fail(...error)
    saveBooking(booking)
    return HttpResponse.json(booking, { status: 201 })
  }),

  http.get(url('/bookings'), async ({ request }) => {
    await latency()
    const userId = userIdOf(request)
    if (!userId) return fail(401, 'UNAUTHORIZED')
    if (userId === 'u1') seedDemoBookings()
    const list = loadBookings().filter((b) => b.userId === userId)
    return HttpResponse.json(list.sort((a, b) => b.createdAt.localeCompare(a.createdAt)))
  }),

  // body: { reason }. Only upcoming, confirmed stays can be cancelled.
  http.post(url('/bookings/:id/cancel'), async ({ request, params }) => {
    await latency()
    const booking = loadBookings().find((b) => b.id === params.id && b.userId === userIdOf(request))
    if (!booking) return fail(404, 'NOT_FOUND')
    if (booking.status !== 'confirmed' || booking.stay.checkIn < toIsoDate(new Date())) return fail(409, 'NOT_CANCELLABLE')
    const { reason } = await request.json()
    const now = new Date()
    const { kind, fee, refund } = cancellationTerms(booking, now)
    return HttpResponse.json(updateBooking(booking.id, { status: 'cancelled', cancellation: { at: now.toISOString(), reason, kind, fee, refund } }))
  }),

  // Profile. Changing the email or phone needs a code sent to the new value (POST /auth/otp, intent "update").
  // body: { name, email, phone, nationality, birthDate, avatar, newsletter, code? }
  http.patch(url('/me'), async ({ request }) => {
    await latency()
    const userId = userIdOf(request)
    const user = loadUsers().find((u) => u.id === userId)
    if (!user) return fail(401, 'UNAUTHORIZED')
    const { code, ...patch } = await request.json()
    const others = loadUsers().filter((u) => u.id !== userId)
    if (patch.email && others.some((u) => u.email?.toLowerCase() === patch.email.toLowerCase())) return fail(409, 'ACCOUNT_EXISTS')
    if (patch.phone && others.some((u) => u.phone === patch.phone)) return fail(409, 'ACCOUNT_EXISTS')
    const emailChanged = Boolean(patch.email) && patch.email.toLowerCase() !== (user.email ?? '').toLowerCase()
    const phoneChanged = Boolean(patch.phone) && patch.phone !== user.phone
    const contactChanged = emailChanged || phoneChanged
    if (contactChanged && !code) return fail(403, 'VERIFY_REQUIRED')
    if (contactChanged && code !== MOCK_OTP) return fail(400, 'INVALID_CODE')
    return HttpResponse.json(updateUser(userId, patch))
  }),

  http.delete(url('/me'), async ({ request }) => {
    await latency()
    const userId = userIdOf(request)
    if (!userId) return fail(401, 'UNAUTHORIZED')
    deleteBookingsOf(userId)
    deleteUser(userId)
    return new HttpResponse(null, { status: 204 })
  }),

  // body: { name, email, bookingId?, topic, message }
  http.post(url('/contact'), async ({ request }) => {
    await latency()
    const body = await request.json()
    if (!body.email || (body.message ?? '').trim().length < 20) return fail(400, 'INVALID')
    return HttpResponse.json({ ticket: `T-${Math.floor(100000 + Math.random() * 900000)}` }, { status: 201 })
  }),

  http.get(url('/bookings/:id'), async ({ request, params }) => {
    await latency()
    const booking = loadBookings().find((b) => b.id === params.id && b.userId === userIdOf(request))
    if (!booking) return fail(404, 'NOT_FOUND')
    return HttpResponse.json(booking)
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
    // Changing the email or phone on the profile: the new value must not belong to someone else.
    if (intent === 'update' && user && user.id !== userIdOf(request)) return fail(409, 'ACCOUNT_EXISTS')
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
