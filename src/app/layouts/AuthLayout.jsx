import { useEffect, useState } from 'react'
import { Outlet, ScrollRestoration } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Logo } from '@/components/brand/Logo'
import { useDocumentTitle, useRouteHandle } from '@/app/hooks'
import { usePreferences } from '@/store/preferences'
import { LANGUAGES } from '@/lib/config'
import { cn } from '@/lib/cn'
import slide1 from '@/assets/home/hero.webp'
import slide2 from '@/assets/destinations/hero.webp'
import slide3 from '@/assets/hotels/hotel-1.webp'

const SLIDES = [slide1, slide2, slide3]
const SLIDE_MS = 5000
const YEAR = new Date().getFullYear()

function Slides() {
  const { t } = useTranslation()
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), SLIDE_MS)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="relative hidden overflow-hidden rounded-[32px] lg:block">
      {SLIDES.map((src, i) => (
        <img
          key={src}
          src={src}
          alt=""
          className={cn('absolute inset-0 size-full object-cover transition-opacity duration-1000', i === index ? 'opacity-100' : 'opacity-0')}
        />
      ))}
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-navy/80 via-navy/10 to-transparent" />
      <div className="absolute inset-x-10 bottom-10 flex flex-col gap-5 text-white">
        <p className="max-w-md text-3xl leading-snug font-bold">{t('auth.slogan')}</p>
        <div className="flex gap-2">
          {SLIDES.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={t('auth.slide', { number: i + 1 })}
              aria-current={i === index}
              className={cn('h-2 rounded-full transition-all', i === index ? 'w-8 bg-white' : 'w-2 bg-white/50')}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

/** Sign in, sign up and code screens: form on one side, photos on the other, no site header. */
export function AuthLayout() {
  const { t } = useTranslation()
  const handle = useRouteHandle()
  useDocumentTitle(handle.title)
  const { lang, setLang } = usePreferences()
  const other = LANGUAGES.find((l) => l !== lang)

  return (
    <div className="grid min-h-dvh gap-6 p-4 sm:p-6 lg:grid-cols-2">
      <div className="flex flex-col">
        <header className="flex items-center justify-between">
          <Logo />
          <button
            type="button"
            onClick={() => setLang(other)}
            lang={other}
            className="rounded-full border border-line-strong px-4 py-1.5 text-sm text-navy hover:border-primary hover:text-primary"
          >
            {t(`languages.${other}`)}
          </button>
        </header>
        <main className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-[440px]">
            <Outlet />
          </div>
        </main>
        <footer className="text-center text-sm text-subtle">{t('auth.copyright', { year: YEAR })}</footer>
      </div>
      <Slides />
      <ScrollRestoration />
    </div>
  )
}
