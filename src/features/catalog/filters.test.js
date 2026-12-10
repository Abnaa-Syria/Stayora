import { pageItems, parseFilters, writeFilters } from './filters'

describe('filters in the URL', () => {
  it('round-trips and drops defaults', () => {
    const f = parseFilters(new URLSearchParams('minPrice=100&maxPrice=300&type=resort,bogus&stars=5,4&amenities=pool&sort=priceAsc&page=2'))
    expect(f).toEqual({ minPrice: 100, maxPrice: 300, types: ['resort'], stars: [5, 4], amenities: ['pool'], sort: 'priceAsc', page: 2 })
    const qs = writeFilters(new URLSearchParams('destination=dahab'), { ...f, minPrice: 0, page: 1, sort: 'recommended' })
    expect(qs.toString()).toBe('destination=dahab&maxPrice=300&type=resort&stars=5%2C4&amenities=pool')
  })

  it('ignores bad values', () => {
    expect(parseFilters(new URLSearchParams('minPrice=abc&maxPrice=-5&sort=cheap&page=0'))).toMatchObject({
      minPrice: 0,
      maxPrice: 0,
      sort: 'recommended',
      page: 1,
    })
  })
})

describe('pageItems', () => {
  it('shows every page when there are few', () => expect(pageItems(1, 3)).toEqual([1, 2, 3]))
  it('adds gaps around the current page', () => expect(pageItems(6, 12)).toEqual([1, '…', 5, 6, 7, '…', 12]))
})
