import { useRef, useState } from 'react'
import { HeroImage } from '@/components/motion/HeroImage'
import { useNavigate, useSearchParams } from 'react-router'
import { Trans, useTranslation } from 'react-i18next'
import { ChevronRight, MapPin, SearchX } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Chip } from '@/components/ui/Chip'
import { DotLine } from '@/components/ui/DotLine'
import { Highlight, SectionHeading } from '@/components/ui/SectionHeading'
import { QueryError } from '@/components/ui/QueryError'
import { DestinationMosaic } from '@/features/catalog/DestinationMosaic'
import { useDestinations } from '@/features/catalog/queries'
import { DestinationField } from '@/features/search/DestinationField'
import { DEFAULT_SEARCH, toSearchString } from '@/features/search/searchParams'
import heroImage from '@/assets/destinations/hero.webp'
import vibeBeach from '@/assets/destinations/vibe-beach.webp'
import vibeCities from '@/assets/destinations/vibe-cities.webp'
import vibeNature from '@/assets/destinations/vibe-nature.webp'
import vibeCulture from '@/assets/destinations/vibe-culture.webp'

const CATEGORIES = ['beach', 'city', 'nature', 'luxury', 'family', 'cultural']

const INSPIRATION = [
  { category: 'beach', image: vibeBeach },
  { category: 'city', image: vibeCities },
  { category: 'nature', image: vibeNature },
  { category: 'cultural', image: vibeCulture },
]

function Hero() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [value, setValue] = useState({ destination: '', q: '', label: '' })

  const onSubmit = (e) => {
    e.preventDefault()
    navigate(`/hotels${toSearchString({ ...DEFAULT_SEARCH, destination: value.destination, q: value.q })}`)
  }

  return (
    <section className="relative isolate z-10 bg-navy text-white">
      <HeroImage src={heroImage} />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-navy/60 via-navy/25 to-transparent rtl:bg-gradient-to-l" />
      <div className="container-site flex min-h-[560px] flex-col justify-center gap-4 pt-32 pb-16 lg:min-h-[660px]">
        <div className="inline-flex w-fit animate-fade-up flex-col gap-2">
          <span className="text-xl uppercase md:text-2xl">{t('destinationsPage.eyebrow')}</span>
          <DotLine className="text-white" />
        </div>
        <h1 className="max-w-3xl animate-fade-up text-4xl leading-[1.2] font-bold tracking-[0.08em] [animation-delay:120ms] sm:text-5xl lg:text-[64px] rtl:tracking-normal">
          {t('destinationsPage.title')}
        </h1>
        <p className="animate-fade-up text-base [animation-delay:240ms] md:text-lg">{t('destinationsPage.subtitle')}</p>
        <form role="search" onSubmit={onSubmit} className="mt-4 flex animate-fade-up [animation-delay:360ms] w-full max-w-xl flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <MapPin className="pointer-events-none absolute start-4 top-1/2 z-10 size-5 -translate-y-1/2 text-accent" aria-hidden />
            <DestinationField
              value={value}
              onChange={setValue}
              label={t('search.where')}
              placeholder={t('destinationsPage.searchPlaceholder')}
              inputClassName="h-13 rounded-full border-white/70 bg-white/10 ps-11 backdrop-blur-sm"
            />
          </div>
          <Button type="submit" size="lg" className="text-xl">
            {t('destinationsPage.searchCta')}
          </Button>
        </form>
      </div>
    </section>
  )
}

export default function DestinationsPage() {
  const { t } = useTranslation()
  const [params, setParams] = useSearchParams()
  const gridRef = useRef(null)
  const category = CATEGORIES.includes(params.get('category')) ? params.get('category') : null
  const { data, isPending, isError, refetch, isPlaceholderData } = useDestinations(category)

  const selectCategory = (next, scroll = false) => {
    setParams(next ? { category: next } : {}, { replace: true, preventScrollReset: true })
    if (scroll) gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <>
      <Hero />

      <section ref={gridRef} className="container-site flex scroll-mt-24 flex-col gap-10 py-16 lg:py-20">
        <div role="group" aria-label={t('destinationsPage.filterLabel')} className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0">
          <Chip selected={!category} onClick={() => selectCategory(null)}>
            {t('categories.all')}
          </Chip>
          {CATEGORIES.map((c) => (
            <Chip key={c} selected={c === category} onClick={() => selectCategory(c)}>
              {t(`categories.${c}`)}
            </Chip>
          ))}
        </div>

        <SectionHeading
          eyebrow={t('destinationsPage.popular')}
          title={<Trans i18nKey="trending.title" components={{ hl: <Highlight /> }} />}
          description={t('trending.description')}
          className="[&_p]:lg:max-w-md"
        />

        <div aria-live="polite" aria-busy={isPending || isPlaceholderData} className={isPlaceholderData ? 'opacity-60 transition-opacity' : undefined}>
          {isError ? (
            <QueryError onRetry={refetch} />
          ) : !isPending && data.length === 0 ? (
            <div className="flex flex-col items-center gap-4 rounded-2xl border border-line py-14 text-center">
              <SearchX className="size-10 text-muted" aria-hidden />
              <p className="text-muted">{t('destinationsPage.empty')}</p>
              <Button variant="outline" size="sm" onClick={() => selectCategory(null)}>
                {t('destinationsPage.showAll')}
              </Button>
            </div>
          ) : (
            <DestinationMosaic destinations={data ?? []} loading={isPending} />
          )}
        </div>
      </section>

      <section className="container-site flex flex-col gap-8 pb-20">
        <SectionHeading
          eyebrow={t('destinationsPage.inspirationEyebrow')}
          title={<Trans i18nKey="home.planner.title" components={{ hl: <Highlight /> }} />}
          description={t('home.planner.description')}
        />
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {INSPIRATION.map(({ category: c, image }) => (
            <li key={c}>
              <button
                type="button"
                onClick={() => selectCategory(c, true)}
                className="group relative block h-[200px] w-full overflow-hidden rounded-2xl text-start"
              >
                <img src={image} alt="" loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <span className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3 text-white">
                  <span className="text-lg leading-snug font-bold">{t(`destinationsPage.inspiration.${c}`)}</span>
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-white/80">
                    <ChevronRight className="size-4 rtl:-scale-x-100" aria-hidden />
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
