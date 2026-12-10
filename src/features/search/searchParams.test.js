import { parseSearch, toSearchString } from './searchParams'

const today = new Date(2026, 2, 1)
const parse = (qs) => parseSearch(new URLSearchParams(qs), today)

describe('parseSearch', () => {
  it('reads a full search', () => {
    expect(parse('destination=dahab&checkIn=2026-03-20&checkOut=2026-03-25&adults=3&children=1&rooms=2')).toEqual({
      destination: 'dahab',
      q: '',
      checkIn: '2026-03-20',
      checkOut: '2026-03-25',
      adults: 3,
      children: 1,
      rooms: 2,
    })
  })

  it('drops past, reversed or malformed dates', () => {
    expect(parse('checkIn=2026-02-01&checkOut=2026-02-03')).toMatchObject({ checkIn: '', checkOut: '' })
    expect(parse('checkIn=2026-03-25&checkOut=2026-03-20')).toMatchObject({ checkIn: '', checkOut: '' })
    expect(parse('checkIn=tomorrow&checkOut=2026-03-20')).toMatchObject({ checkIn: '', checkOut: '' })
  })

  it('clamps guests and keeps rooms at most adults', () => {
    expect(parse('adults=0&children=-2&rooms=9')).toMatchObject({ adults: 1, children: 0, rooms: 1 })
    expect(parse('adults=40&rooms=abc')).toMatchObject({ adults: 16, rooms: 1 })
  })
})

describe('toSearchString', () => {
  it('skips empty fields', () => {
    expect(toSearchString({ destination: 'luxor', q: '', checkIn: '', checkOut: '', adults: 2, children: 0, rooms: 1 })).toBe(
      '?destination=luxor&adults=2&children=0&rooms=1',
    )
  })
})
