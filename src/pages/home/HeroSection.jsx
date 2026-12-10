import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { BadgeCheck, Building2, ChevronRight, Headset, MapPin } from 'lucide-react'
import { DotLine } from '@/components/ui/DotLine'
import { SearchBar } from '@/features/search/SearchBar'
import heroImage from '@/assets/home/hero.webp'

const TRUST = [
  { icon: Building2, key: 'handpicked' },
  { icon: BadgeCheck, key: 'bestPrice' },
  { icon: Headset, key: 'support' },
]

const FEATURED = 'sharm-el-sheikh'

export function HeroSection() {
  const { t } = useTranslation()
  return (
    <section className="relative isolate z-10 bg-navy text-white">
      <img src={heroImage} alt="" fetchPriority="high" className="absolute inset-0 -z-10 size-full object-cover" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-navy/50 via-navy/20 to-navy/60" />

      <div className="container-site flex min-h-[100svh] flex-col justify-end gap-10 pt-32 pb-10 lg:min-h-[940px] lg:gap-16 lg:pt-44">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex max-w-[640px] flex-col gap-3">
            <div className="inline-flex w-fit flex-col gap-2">
              <span className="text-xl md:text-[28px]">{t('home.hero.eyebrow')}</span>
              <DotLine className="text-white" />
            </div>
            <h1 className="text-5xl leading-[1.2] font-bold tracking-[0.08em] sm:text-6xl lg:text-[80px] rtl:tracking-normal">
              {t('home.hero.title1')}
              <br />
              {t('home.hero.title2')}{' '}
              <span className="text-[0.78em] text-sky">{t('home.hero.title3')}</span>
            </h1>
            <p className="max-w-[530px] text-base leading-relaxed md:text-lg">{t('home.hero.body')}</p>
          </div>

          <Link
            to={`/hotels?destination=${FEATURED}`}
            className="group hidden w-[298px] shrink-0 flex-col gap-4 rounded-[30px] bg-white/20 p-8 backdrop-blur-[6px] transition-colors hover:bg-white/25 lg:flex"
          >
            <span className="flex items-start gap-3">
              <MapPin className="mt-1 size-6 shrink-0" aria-hidden />
              <span className="flex flex-col gap-1.5">
                <span className="text-[22px] font-bold">{t('home.hero.featuredName')}</span>
                <span className="text-lg text-line-strong">{t('home.hero.featuredCountry')}</span>
              </span>
            </span>
            <span aria-hidden className="relative block h-0.5 w-full bg-line-strong/40">
              <span className="absolute inset-y-0 start-0 w-12 bg-white" />
            </span>
            <span className="flex items-center gap-4">
              <span className="flex-1 text-lg leading-snug text-line-strong">{t('home.hero.featuredText')}</span>
              <span className="flex size-10 items-center justify-center rounded-full border border-white transition-colors group-hover:bg-white group-hover:text-navy">
                <ChevronRight className="size-5 rtl:-scale-x-100" aria-hidden />
              </span>
            </span>
          </Link>
        </div>

        <div className="flex flex-col gap-6">
          <SearchBar />
          <ul className="flex flex-wrap gap-x-16 gap-y-4">
            {TRUST.map(({ icon: Icon, key }) => (
              <li key={key} className="flex items-center gap-3">
                <Icon className="size-6 text-accent" aria-hidden />
                <span className="flex flex-col gap-0.5 leading-tight">
                  <span className="text-sm">{t(`home.trust.${key}.title`)}</span>
                  <span className="text-xs text-white/70">{t(`home.trust.${key}.text`)}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
