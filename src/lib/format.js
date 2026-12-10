import { CURRENCIES } from './config'

const LOCALES = { en: 'en-US', ar: 'ar-EG-u-nu-latn' }

const localeOf = (lang) => LOCALES[lang] ?? LOCALES.en

/** Converts a USD amount to the display currency. */
export function convert(amountUsd, currency) {
  return amountUsd * (CURRENCIES[currency]?.rate ?? 1)
}

/**
 * Formats a USD amount in the user's currency and language.
 * Whole amounts drop the decimals ("$2,000"); others keep two ("$2,834.75").
 */
export function formatMoney(amountUsd, { currency = 'USD', lang = 'en', signed = false } = {}) {
  const value = convert(amountUsd, currency)
  const whole = Math.abs(value % 1) < 0.005
  const text = new Intl.NumberFormat(localeOf(lang), {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2,
  })
    .format(Math.abs(value))
    // Arabic writes "US$", which the bidi algorithm shows as "$US" in RTL text.
    .replace('US$', '$')
  if (value < 0) return `−${text}`
  return signed && value > 0 ? `+${text}` : text
}

/** "20 Mar 2026" / "20 مارس 2026". Accepts a Date or an ISO "YYYY-MM-DD" string. */
export function formatDate(date, lang = 'en', options = {}) {
  const d = typeof date === 'string' ? parseIsoDate(date) : date
  return new Intl.DateTimeFormat(localeOf(lang), {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...options,
  }).format(d)
}

export function formatNumber(value, lang = 'en') {
  return new Intl.NumberFormat(localeOf(lang)).format(value)
}

/** Parses "YYYY-MM-DD" as a local date (avoids the UTC shift of `new Date(iso)`). */
export function parseIsoDate(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function toIsoDate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** Nights between two ISO dates (check-out minus check-in). */
export function nightsBetween(checkIn, checkOut) {
  const ms = parseIsoDate(checkOut) - parseIsoDate(checkIn)
  return Math.max(0, Math.round(ms / 86_400_000))
}
