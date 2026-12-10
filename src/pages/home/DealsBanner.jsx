import { Trans, useTranslation } from 'react-i18next'
import { BadgeCheck, CalendarCheck, Tag } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { formatNumber } from '@/lib/format'
import image from '@/assets/home/deals-banner.webp'

const MAX_DISCOUNT = 30
const POINTS = [
  { icon: Tag, key: 'price' },
  { icon: CalendarCheck, key: 'instant' },
  { icon: BadgeCheck, key: 'verified' },
]

/** Rebuilt in code (the design exports it as one English image) so it works in Arabic too. */
export function DealsBanner() {
  const { t, i18n } = useTranslation()
  const percent = formatNumber(MAX_DISCOUNT, i18n.language)
  return (
    <section className="container-site py-8">
      <div data-reveal="scale" className="group relative isolate overflow-hidden rounded-3xl bg-navy text-white">
        <img src={image} alt="" loading="lazy" className="absolute inset-y-0 end-0 -z-10 h-full w-full object-cover transition-transform duration-[1.5s] ease-out group-hover:scale-105 md:w-2/3" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-navy from-35% via-navy/85 to-navy/10 rtl:bg-gradient-to-l" />

        <div className="flex flex-col gap-6 p-6 sm:p-10 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-3">
            <span className="text-xs font-semibold tracking-[0.2em] text-accent uppercase rtl:tracking-normal">{t('home.banner.eyebrow')}</span>
            <h2 className="text-3xl font-bold md:text-4xl">
              <Trans i18nKey="home.banner.title" components={{ hl: <span className="text-accent" /> }} />
            </h2>
            <p className="text-white/80">{t('home.banner.text', { percent })}</p>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 pt-1 text-sm text-white/90">
              {POINTS.map(({ icon: Icon, key }) => (
                <li key={key} className="flex items-center gap-2">
                  <Icon className="size-4 text-accent" aria-hidden />
                  {t(`home.banner.points.${key}`)}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex items-center gap-6">
            <Button to="/offers" variant="light" size="lg">
              {t('home.banner.cta')}
            </Button>
            <span className="flex size-24 shrink-0 flex-col items-center justify-center rounded-full bg-accent text-navy shadow-pop">
              <span className="text-xs font-semibold">{t('home.banner.upTo')}</span>
              <span className="text-2xl leading-none font-extrabold">{t('home.banner.percent', { percent })}</span>
              <span className="text-xs font-semibold">{t('home.banner.off')}</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
