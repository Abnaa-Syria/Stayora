import { PRICING } from './config'
import { nightsBetween } from './format'

const round2 = (n) => Math.round(n * 100) / 100

/**
 * Quantity an add-on is charged for, by its unit:
 *   trip       = once (or `quantity` times)
 *   person     = per person taking part; `quantity` is that head count, all guests by default
 *   person_day = per person per night
 */
export function addOnQuantity(addOn, { guests, nights }) {
  switch (addOn.unit) {
    case 'person':
      return addOn.quantity ?? guests
    case 'person_day':
      return (addOn.quantity ?? guests) * nights
    default:
      return addOn.quantity ?? 1
  }
}

/**
 * The single price calculation used by every summary (requirements doc, section 3.2):
 *   rooms    = price per night × nights × rooms
 *   addOns   = Σ add-on price × quantity
 *   discount = member rate × rooms (signed-in users only)
 *   taxes    = tax rate × (rooms + addOns − discount)
 *   total    = rooms + addOns − discount + taxes
 * All amounts are USD; convert only for display.
 */
export function calculatePricing({
  pricePerNight,
  checkIn,
  checkOut,
  rooms = 1,
  guests = 2,
  addOns = [],
  isMember = false,
  taxRate = PRICING.taxRate,
  memberDiscountRate = PRICING.memberDiscountRate,
}) {
  const nights = nightsBetween(checkIn, checkOut)
  const roomsTotal = round2(pricePerNight * nights * rooms)
  const addOnLines = addOns.map((a) => {
    const quantity = addOnQuantity(a, { guests, nights })
    return { id: a.id, title: a.title, unit: a.unit, quantity, amount: round2(a.price * quantity) }
  })
  const addOnsTotal = round2(addOnLines.reduce((sum, l) => sum + l.amount, 0))
  const discount = isMember ? round2(roomsTotal * memberDiscountRate) : 0
  const taxes = round2((roomsTotal + addOnsTotal - discount) * taxRate)
  const total = round2(roomsTotal + addOnsTotal - discount + taxes)

  return { nights, rooms: roomsTotal, addOnLines, addOns: addOnsTotal, discount, taxes, total }
}
