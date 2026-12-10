// Card helpers for the simulated payment form. Accepted brands: Visa, Mastercard, mada.

// mada card ranges (first 6 digits). mada cards also start with 4 or 5, so they are checked first.
const MADA_BINS = new Set([
  '400861', '401757', '407197', '407395', '409201', '410685', '417633', '419593', '422817', '422818', '422819',
  '428331', '428671', '428672', '428673', '431361', '432328', '434107', '439954', '440533', '440647', '440795',
  '445564', '446393', '446404', '446672', '455036', '455708', '457865', '458456', '462220', '468540', '468541',
  '468542', '468543', '483010', '483011', '483012', '484783', '486094', '486095', '486096', '489317', '489318',
  '489319', '504300', '508160', '513213', '521076', '524130', '524514', '529415', '529741', '530906', '531095',
  '532013', '535825', '535989', '536023', '537767', '543085', '543357', '549760', '554180', '585265', '588845',
  '588846', '588847', '588848', '588849', '588850', '588851', '588982', '588983', '589005', '589206', '604906',
  '605141', '636120', '968201', '968202', '968203', '968204', '968205', '968206', '968207', '968208', '968209',
  '968211',
])

export const CARD_BRANDS = ['visa', 'mastercard', 'mada']

export const digitsOf = (value) => value.replace(/\D/g, '')

/** 'mada' | 'visa' | 'mastercard' | null, from the digits typed so far. */
export function detectBrand(value) {
  const n = digitsOf(value)
  if (n.length >= 6 && MADA_BINS.has(n.slice(0, 6))) return 'mada'
  if (/^4/.test(n)) return 'visa'
  if (/^(5[1-5]|2[2-7])/.test(n)) return 'mastercard'
  return null
}

/** Luhn checksum, used by every card number. */
export function luhnValid(value) {
  const n = digitsOf(value)
  let sum = 0
  for (let i = 0; i < n.length; i++) {
    let d = Number(n[n.length - 1 - i])
    if (i % 2 === 1) {
      d *= 2
      if (d > 9) d -= 9
    }
    sum += d
  }
  return n.length > 0 && sum % 10 === 0
}

/** "4242424242424242" → "4242 4242 4242 4242". */
export const formatCardNumber = (value) => digitsOf(value).slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ')

/** "1228" → "12/28". */
export function formatExpiry(value) {
  const n = digitsOf(value).slice(0, 4)
  return n.length > 2 ? `${n.slice(0, 2)}/${n.slice(2)}` : n
}

/** "MM/YY", valid until the end of that month. */
export function expiryValid(value, today = new Date()) {
  const match = /^(\d{2})\/(\d{2})$/.exec(value)
  if (!match) return false
  const month = Number(match[1])
  const year = 2000 + Number(match[2])
  if (month < 1 || month > 12) return false
  return new Date(year, month, 1) > today
}

/** Field → error key for the card fields; empty when the card looks valid. */
export function cardProblems({ cardNumber = '', cardName = '', expiry = '', cvv = '' }, today = new Date()) {
  const problems = {}
  const n = digitsOf(cardNumber)
  if (!n) problems.cardNumber = 'required'
  else if (n.length !== 16 || !luhnValid(n)) problems.cardNumber = 'cardNumber'
  else if (!detectBrand(n)) problems.cardNumber = 'cardBrand'
  if (cardName.trim().length < 2) problems.cardName = cardName.trim() ? 'cardName' : 'required'
  if (!expiry) problems.expiry = 'required'
  else if (!expiryValid(expiry, today)) problems.expiry = 'expiry'
  if (!cvv) problems.cvv = 'required'
  else if (!/^\d{3}$/.test(cvv)) problems.cvv = 'cvv'
  return problems
}
