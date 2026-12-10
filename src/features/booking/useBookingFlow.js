import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { useHotel } from '@/features/catalog/queries'
import { parseSearch, toSearchString } from '@/features/search/searchParams'
import { calculatePricing } from '@/lib/pricing'
import { bookingProblem } from '@/pages/hotel/bookingProblem'
import { useIsSignedIn } from '@/store/auth'
import { useAddOns } from './queries'
import { useDraftAddOns } from './draft'

/**
 * The booking in progress. Hotel, room, dates and guests live in the URL
 * (/booking/add-ons?hotel=h1&room=h1-deluxe&checkIn=…), so the flow survives a reload and can be shared.
 * The chosen add-ons live in the session draft.
 */
export function useBookingFlow() {
  const [params] = useSearchParams()
  const search = useMemo(() => parseSearch(params), [params])
  const hotelId = params.get('hotel') ?? ''
  const roomId = params.get('room') ?? ''
  const hotelQuery = useHotel(hotelId)
  const addOnsQuery = useAddOns(hotelId)
  const signedIn = useIsSignedIn()

  const hotel = hotelQuery.data
  const room = hotel?.rooms.find((r) => r.id === roomId)
  const key = [hotelId, roomId, search.checkIn, search.checkOut, search.adults, search.children, search.rooms].join('|')
  const draft = useDraftAddOns(key)
  const guests = search.adults + search.children

  let problem = null
  if (!hotelId || hotelQuery.error?.status === 404) problem = 'hotel'
  else if (hotel && !room) problem = 'room'
  else if (room) problem = bookingProblem(room, search)

  // Chosen add-ons with their catalog data, in catalog order.
  const selected = useMemo(() => {
    const items = (addOnsQuery.data ?? []).flatMap((g) => g.items)
    return items.filter((a) => draft[a.id]).map((a) => ({ ...a, ...draft[a.id] }))
  }, [addOnsQuery.data, draft])

  const pricing = useMemo(
    () =>
      room && !problem
        ? calculatePricing({
            pricePerNight: room.price,
            checkIn: search.checkIn,
            checkOut: search.checkOut,
            rooms: search.rooms,
            guests,
            addOns: selected,
            isMember: signedIn,
          })
        : null,
    [room, problem, search, guests, selected, signedIn],
  )

  const stay = { ...search, guests }
  const hotelLink = `/hotels/${hotelId}${toSearchString({ ...search, destination: '', q: '' })}&room=${roomId}`

  return { params, search, stay, hotelId, roomId, hotel, room, hotelQuery, addOnsQuery, key, draft, selected, pricing, problem, hotelLink }
}

/** Add-on lines for the order summary: catalog item + charged amount. */
export function summaryLines(selected, pricing) {
  return selected.map((a, i) => ({ id: a.id, title: a.title, unit: a.unit, people: a.quantity ?? null, amount: pricing.addOnLines[i].amount }))
}
