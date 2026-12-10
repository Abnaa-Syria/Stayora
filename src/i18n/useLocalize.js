import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'

/** Picks the current language from a `{ en, ar }` value coming from the API. */
export function useLocalize() {
  const { i18n } = useTranslation()
  const lang = i18n.language
  return useCallback((value) => (value && typeof value === 'object' ? (value[lang] ?? value.en) : value), [lang])
}
