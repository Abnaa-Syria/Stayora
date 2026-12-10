import { useCallback } from 'react'
import { usePreferences } from '@/store/preferences'
import { formatMoney } from '@/lib/format'

/** Formats a USD amount in the visitor's currency and language. */
export function useMoney() {
  const currency = usePreferences((s) => s.currency)
  const lang = usePreferences((s) => s.lang)
  return useCallback((usd, options) => formatMoney(usd, { currency, lang, ...options }), [currency, lang])
}
