import { parseIsoDate, toIsoDate } from '@/lib/format'

export const GUEST_LIMITS = {
  adults: { min: 1, max: 16 },
  children: { min: 0, max: 10 },
  rooms: { min: 1, max: 8 },
}

export const DEFAULT_SEARCH = { destination: '', q: '', checkIn: '', checkOut: '', adults: 2, children: 0, rooms: 1 }

const ISO = /^\d{4}-\d{2}-\d{2}$/

function clampInt(value, { min, max }, fallback) {
  const n = Number.parseInt(value, 10)
  return Number.isNaN(n) ? fallback : Math.min(max, Math.max(min, n))
}

/**
 * Reads a search from the URL. Bad values fall back to defaults: dates must be valid,
 * not in the past and in order; rooms never exceed adults.
 */
export function parseSearch(params, today = new Date()) {
  const todayIso = toIsoDate(today)
  let checkIn = params.get('checkIn') ?? ''
  let checkOut = params.get('checkOut') ?? ''
  const validDate = (v) => ISO.test(v) && !Number.isNaN(parseIsoDate(v).getTime()) && v >= todayIso
  if (!validDate(checkIn) || !validDate(checkOut) || checkOut <= checkIn) {
    checkIn = ''
    checkOut = ''
  }
  const adults = clampInt(params.get('adults'), GUEST_LIMITS.adults, DEFAULT_SEARCH.adults)
  return {
    destination: params.get('destination') ?? '',
    q: params.get('q') ?? '',
    checkIn,
    checkOut,
    adults,
    children: clampInt(params.get('children'), GUEST_LIMITS.children, DEFAULT_SEARCH.children),
    rooms: Math.min(adults, clampInt(params.get('rooms'), GUEST_LIMITS.rooms, DEFAULT_SEARCH.rooms)),
  }
}

/** Builds the query string for /hotels, leaving out empty values and defaults-free fields. */
export function toSearchString(search) {
  const params = new URLSearchParams()
  for (const key of ['destination', 'q', 'checkIn', 'checkOut']) {
    if (search[key]) params.set(key, search[key])
  }
  for (const key of ['adults', 'children', 'rooms']) params.set(key, String(search[key]))
  return `?${params}`
}
