import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { CURRENCIES, DEFAULT_CURRENCY, DEFAULT_LANGUAGE, LANGUAGES } from '@/lib/config'

function browserLanguage() {
  const lang = typeof navigator !== 'undefined' ? navigator.language?.slice(0, 2) : null
  return LANGUAGES.includes(lang) ? lang : DEFAULT_LANGUAGE
}

/** Display language and currency, kept across visits. */
export const usePreferences = create(
  persist(
    (set) => ({
      lang: browserLanguage(),
      currency: DEFAULT_CURRENCY,
      setLang: (lang) => LANGUAGES.includes(lang) && set({ lang }),
      setCurrency: (currency) => currency in CURRENCIES && set({ currency }),
    }),
    { name: 'stayora-preferences' },
  ),
)
