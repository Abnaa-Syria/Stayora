import { useEffect } from 'react'
import { useLocation, useMatches } from 'react-router'
import { useTranslation } from 'react-i18next'

/** Merges the matched routes' `handle` objects ({ title, header }); deepest wins. */
export function useRouteHandle() {
  const matches = useMatches()
  return matches.reduce((acc, m) => ({ ...acc, ...(m.handle ?? {}) }), {})
}

/** Sets the description <meta>. */
export function setMetaDescription(text) {
  document.querySelector('meta[name="description"]')?.setAttribute('content', text)
}

/**
 * Sets "<Page> | Stayora" as the tab title and the page's description (meta.<page>, or the site default),
 * in the current language. `null` leaves both to the page (hotel details).
 */
export function useDocumentTitle(titleKey) {
  const { t, i18n } = useTranslation()
  useEffect(() => {
    if (titleKey === null) return
    document.title = titleKey && titleKey !== 'pages.home' ? `${t(titleKey)} | Stayora` : `Stayora | ${t('home.hero.eyebrow')}`
    const page = titleKey?.replace(/^pages\./, '')
    setMetaDescription(t(`meta.${page}`, { defaultValue: t('meta.default') }))
  }, [titleKey, t, i18n.language])
}

/**
 * Scrolls to the element named by the URL hash (/contact#faq, /about#how-we-work).
 * Pages load lazily and may render the target late, so it retries for a moment.
 */
export function useHashScroll() {
  const { hash, key } = useLocation()
  useEffect(() => {
    if (!hash) return
    const id = decodeURIComponent(hash.slice(1))
    let tries = 0
    const timer = setInterval(() => {
      const el = document.getElementById(id)
      if (el || ++tries > 20) clearInterval(timer)
      el?.scrollIntoView({ block: 'start' })
    }, 100)
    return () => clearInterval(timer)
  }, [hash, key])
}
