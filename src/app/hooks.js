import { useEffect } from 'react'
import { useMatches } from 'react-router'
import { useTranslation } from 'react-i18next'

/** Merges the matched routes' `handle` objects ({ title, header }); deepest wins. */
export function useRouteHandle() {
  const matches = useMatches()
  return matches.reduce((acc, m) => ({ ...acc, ...(m.handle ?? {}) }), {})
}

/** Sets "<Page> | Stayora" as the tab title, in the current language. */
export function useDocumentTitle(titleKey) {
  const { t, i18n } = useTranslation()
  useEffect(() => {
    if (titleKey === null) return
    document.title = titleKey && titleKey !== 'pages.home' ? `${t(titleKey)} | Stayora` : 'Stayora'
  }, [titleKey, t, i18n.language])
}
