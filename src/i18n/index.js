import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { usePreferences } from '@/store/preferences'
import en from './en.json'
import ar from './ar.json'

function applyDocumentLanguage(lang) {
  document.documentElement.lang = lang
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
}

// A shared link can force the language: /hotels?lang=ar
const urlLang = new URLSearchParams(window.location.search).get('lang')
if (urlLang) usePreferences.getState().setLang(urlLang)

const initial = usePreferences.getState().lang

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, ar: { translation: ar } },
  lng: initial,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})
applyDocumentLanguage(initial)

// Keep i18next and <html lang/dir> in step with the stored preference.
usePreferences.subscribe((state, prev) => {
  if (state.lang !== prev.lang) {
    i18n.changeLanguage(state.lang)
    applyDocumentLanguage(state.lang)
  }
})

export default i18n
