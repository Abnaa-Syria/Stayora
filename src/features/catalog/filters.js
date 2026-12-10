// Filters of the hotel results page, kept in the URL next to the search.
export const PROPERTY_TYPES = ['hotel', 'resort', 'lodge', 'apartment']
export const STAR_OPTIONS = [5, 4, 3, 2, 1]
export const AMENITY_FILTERS = ['wifi', 'pool', 'breakfast', 'freeCancellation', 'airportShuttle']
export const SORTS = ['recommended', 'priceAsc', 'priceDesc', 'rating']
export const PRICE_BOUNDS = { min: 0, max: 800, step: 10 } // USD per night; max means "and above"

const list = (value, allowed) => (value ?? '').split(',').filter((v) => allowed.includes(v))

export function parseFilters(params) {
  const num = (key, fallback) => {
    const n = Number(params.get(key))
    return params.has(key) && Number.isFinite(n) ? Math.min(PRICE_BOUNDS.max, Math.max(PRICE_BOUNDS.min, n)) : fallback
  }
  const minPrice = num('minPrice', PRICE_BOUNDS.min)
  const maxPrice = Math.max(minPrice, num('maxPrice', PRICE_BOUNDS.max))
  const page = Number.parseInt(params.get('page'), 10)
  return {
    minPrice,
    maxPrice,
    types: list(params.get('type'), PROPERTY_TYPES),
    stars: list(params.get('stars'), STAR_OPTIONS.map(String)).map(Number),
    amenities: list(params.get('amenities'), AMENITY_FILTERS),
    sort: SORTS.includes(params.get('sort')) ? params.get('sort') : 'recommended',
    page: page > 0 ? page : 1,
  }
}

/** Writes filters into `params` (a URLSearchParams), dropping defaults. */
export function writeFilters(params, filters) {
  const next = new URLSearchParams(params)
  const set = (key, value, isDefault) => (isDefault ? next.delete(key) : next.set(key, value))
  set('minPrice', filters.minPrice, filters.minPrice <= PRICE_BOUNDS.min)
  set('maxPrice', filters.maxPrice, filters.maxPrice >= PRICE_BOUNDS.max)
  set('type', filters.types.join(','), !filters.types.length)
  set('stars', filters.stars.join(','), !filters.stars.length)
  set('amenities', filters.amenities.join(','), !filters.amenities.length)
  set('sort', filters.sort, filters.sort === 'recommended')
  set('page', filters.page, filters.page <= 1)
  return next
}

/** Query for GET /hotels. */
export function toApiParams(search, filters, pageSize) {
  return {
    destination: search.destination,
    q: search.q,
    category: search.category,
    minPrice: filters.minPrice > PRICE_BOUNDS.min ? filters.minPrice : undefined,
    maxPrice: filters.maxPrice < PRICE_BOUNDS.max ? filters.maxPrice : undefined,
    type: filters.types.join(',') || undefined,
    stars: filters.stars.join(',') || undefined,
    amenities: filters.amenities.join(',') || undefined,
    sort: filters.sort,
    page: filters.page,
    pageSize,
  }
}

/** Page numbers with gaps: [1, '…', 4, 5, 6, '…', 12]. */
export function pageItems(page, totalPages) {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1)
  const items = [1]
  const from = Math.max(2, page - 1)
  const to = Math.min(totalPages - 1, page + 1)
  if (from > 2) items.push('…')
  for (let i = from; i <= to; i++) items.push(i)
  if (to < totalPages - 1) items.push('…')
  items.push(totalPages)
  return items
}
