import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { usePreferences } from '@/store/preferences'

// Each language is its own chunk: a visitor downloads only the one they read.
const LOADERS = {
  en: () => import('./en.json'),
  ar: () => import('./ar.json'),
}

function applyDocumentLanguage(lang) {
  document.documentElement.lang = lang
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
}

async function loadLanguage(lang) {
  if (i18n.hasResourceBundle(lang, 'translation')) return
  const { default: messages } = await LOADERS[lang]()
  i18n.addResourceBundle(lang, 'translation', messages)
}

// A shared link can force the language: /hotels?lang=ar
const urlLang = new URLSearchParams(window.location.search).get('lang')
if (urlLang) usePreferences.getState().setLang(urlLang)

const initial = usePreferences.getState().lang

/** Resolves once the current language is loaded; main.jsx waits for it before the first render. */
export const i18nReady = i18n
  .use(initReactI18next)
  .init({ resources: {}, partialBundledLanguages: true, lng: initial, fallbackLng: initial, interpolation: { escapeValue: false } })
  .then(() => loadLanguage(initial))
  .then(() => applyDocumentLanguage(initial))

// Keep i18next and <html lang/dir> in step with the stored preference.
usePreferences.subscribe(async (state, prev) => {
  if (state.lang === prev.lang) return
  await loadLanguage(state.lang)
  await i18n.changeLanguage(state.lang)
  applyDocumentLanguage(state.lang)
})

export default i18n
