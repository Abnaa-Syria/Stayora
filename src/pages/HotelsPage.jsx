import { useEffect, useRef, useState } from 'react'
import { HeroImage } from '@/components/motion/HeroImage'
import { useSearchParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { SearchX, SlidersHorizontal, X } from 'lucide-react'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { Button } from '@/components/ui/Button'
import { DotLine } from '@/components/ui/DotLine'
import { Pagination } from '@/components/ui/Pagination'
import { QueryError } from '@/components/ui/QueryError'
import { FiltersPanel } from '@/features/catalog/FiltersPanel'
import { HotelListCard, HotelListCardSkeleton } from '@/features/catalog/HotelListCard'
import { parseFilters, SORTS, toApiParams, writeFilters } from '@/features/catalog/filters'
import { useDestinations, useHotels } from '@/features/catalog/queries'
import { SearchBar } from '@/features/search/SearchBar'
import { parseSearch, toSearchString } from '@/features/search/searchParams'
import { useLocalize } from '@/i18n/useLocalize'
import { formatNumber, nightsBetween } from '@/lib/format'
import { HOTELS_PAGE_SIZE } from '@/lib/config'
import heroImage from '@/assets/hotels/hero.webp'

function Hero({ search, destinationLabel }) {
  const { t } = useTranslation()
  return (
    <section className="relative isolate z-10 bg-navy text-white">
      <HeroImage src={heroImage} />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-navy/60 via-navy/30 to-navy/60" />
      <div className="container-site flex min-h-[620px] flex-col justify-end gap-8 pt-32 pb-12 lg:min-h-[751px] lg:pb-16">
        <div className="flex flex-col gap-3">
          <div className="inline-flex w-fit animate-fade-up flex-col gap-2">
            <span className="text-xl md:text-[28px]">{t('hotelsPage.eyebrow')}</span>
            <DotLine className="text-white" />
          </div>
          <h1 className="max-w-3xl animate-fade-up text-4xl leading-[1.2] font-bold tracking-[0.08em] [animation-delay:120ms] sm:text-5xl lg:text-[64px] rtl:tracking-normal">
            {t('hotelsPage.title')}
          </h1>
          <p className="animate-fade-up text-base [animation-delay:240ms] md:text-lg">{t('hotelsPage.subtitle')}</p>
        </div>
        {/* Remount when the URL search changes (back/forward) so the fields follow it. */}
        <div className="animate-fade-up [animation-delay:360ms]">
          <SearchBar key={toSearchString(search)} initial={search} destinationLabel={destinationLabel} />
        </div>
      </div>
    </section>
  )
}

function FiltersDrawer({ open, onClose, children }) {
  const { t } = useTranslation()
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label={t('filters.title')}
      data-drawer
      className="my-0 ms-auto me-0 h-dvh max-h-none w-[min(100%,380px)] max-w-none bg-white p-0 backdrop:bg-navy/50"
    >
      <div className="flex justify-end p-3">
        <button type="button" onClick={onClose} aria-label={t('common.close')} className="rounded-full p-2 hover:bg-surface">
          <X className="size-5" aria-hidden />
        </button>
      </div>
      <div className="px-6 pb-8">{children}</div>
    </dialog>
  )
}

export default function HotelsPage() {
  const { t, i18n } = useTranslation()
  const localize = useLocalize()
  const [params, setParams] = useSearchParams()
  const [drawer, setDrawer] = useState(false)
  const listRef = useRef(null)

  const search = { ...parseSearch(params), category: params.get('category') ?? '' }
  const filters = parseFilters(params)
  const nights = search.checkIn && search.checkOut ? nightsBetween(search.checkIn, search.checkOut) : 0
  const { data, isPending, isError, refetch, isPlaceholderData } = useHotels(toApiParams(search, filters, HOTELS_PAGE_SIZE))
  const { data: destinations } = useDestinations()
  const destination = destinations?.find((d) => d.slug === search.destination)
  const place = destination ? localize(destination.name) : search.q

  const update = (patch, { scroll = true } = {}) => {
    setParams(writeFilters(params, { ...filters, page: 1, ...patch }), { preventScrollReset: true })
    setDrawer(false)
    if (scroll) listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  const reset = () => update({ minPrice: 0, maxPrice: Infinity, types: [], stars: [], amenities: [] })

  const totalPages = data ? Math.ceil(data.total / data.pageSize) : 0
  // Links to a hotel keep the dates and guests.
  const hotelSearch = toSearchString({ ...search, destination: '', q: '' })
  const filtersKey = JSON.stringify(filters)
  const panel = <FiltersPanel key={filtersKey} value={filters} facets={data?.facets} onApply={(f) => update({ ...f, page: 1 })} onReset={reset} />

  const crumbs = [{ label: t('nav.home'), to: '/' }, { label: t('nav.hotels'), to: place ? '/hotels' : undefined }]
  if (place) crumbs.push({ label: place })

  return (
    <>
      <Hero search={search} destinationLabel={destination ? localize(destination.name) : ''} />

      <div ref={listRef} className="container-site grid scroll-mt-24 gap-8 py-10 lg:grid-cols-[350px_1fr] lg:gap-12">
        <div className="flex flex-col gap-8">
          <Breadcrumbs items={crumbs} />
          <aside className="hidden rounded-2xl bg-white p-6 shadow-[0_0_24px_rgba(15,106,229,0.12)] lg:block">{panel}</aside>
        </div>

        <section aria-labelledby="results-title" className="flex min-w-0 flex-col gap-6 lg:pt-14">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="results-title" className="text-base font-bold text-navy" aria-live="polite">
              {data
                ? place
                  ? t('hotelsPage.countIn', { count: data.total, formatted: formatNumber(data.total, i18n.language), place })
                  : t('hotelsPage.count', { count: data.total, formatted: formatNumber(data.total, i18n.language) })
                : t('hotelsPage.loading')}
            </h2>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setDrawer(true)}>
                <SlidersHorizontal className="size-4" aria-hidden />
                {t('filters.title')}
              </Button>
              <label className="flex items-center gap-2 text-sm text-muted">
                {t('sort.label')}
                <select
                  value={filters.sort}
                  onChange={(e) => update({ sort: e.target.value }, { scroll: false })}
                  className="h-9 rounded-lg border border-line-strong bg-white px-2 text-sm text-navy"
                >
                  {SORTS.map((s) => (
                    <option key={s} value={s}>
                      {t(`sort.${s}`)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {isError ? (
            <QueryError onRetry={refetch} />
          ) : isPending ? (
            <ul className="flex flex-col gap-5">
              {Array.from({ length: 4 }, (_, i) => (
                <li key={i}>
                  <HotelListCardSkeleton />
                </li>
              ))}
            </ul>
          ) : data.items.length === 0 ? (
            <div className="flex flex-col items-center gap-4 rounded-2xl border border-line px-6 py-16 text-center">
              <SearchX className="size-10 text-muted" aria-hidden />
              <h3 className="text-xl font-bold text-navy">{t('hotelsPage.emptyTitle')}</h3>
              <p className="max-w-md text-muted">{t('hotelsPage.emptyText')}</p>
              <div className="flex flex-wrap justify-center gap-3">
                <Button variant="outline" onClick={reset}>
                  {t('filters.reset')}
                </Button>
                <Button to="/hotels">{t('hotelsPage.allHotels')}</Button>
              </div>
            </div>
          ) : (
            <ul className={`flex flex-col gap-5 transition-opacity ${isPlaceholderData ? 'opacity-60' : ''}`} aria-busy={isPlaceholderData}>
              {data.items.map((hotel) => (
                <li key={hotel.id}>
                  <HotelListCard hotel={hotel} search={hotelSearch} nights={nights} rooms={search.rooms} />
                </li>
              ))}
            </ul>
          )}

          {data && <Pagination page={filters.page} totalPages={totalPages} onChange={(page) => update({ page })} />}
        </section>
      </div>

      <FiltersDrawer open={drawer} onClose={() => setDrawer(false)}>
        {panel}
      </FiltersDrawer>
    </>
  )
}
