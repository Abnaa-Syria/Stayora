import { useEffect, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { Trans, useTranslation } from 'react-i18next'
import { ChevronDown, Clock, CreditCard, MapPin, ShieldCheck, Star } from 'lucide-react'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { Button } from '@/components/ui/Button'
import { Carousel, CarouselArrows } from '@/components/ui/Carousel'
import { Highlight, SectionHeading } from '@/components/ui/SectionHeading'
import { QueryError } from '@/components/ui/QueryError'
import { Skeleton } from '@/components/ui/Skeleton'
import { Stars } from '@/components/ui/Stars'
import { AMENITY_ICONS } from '@/features/catalog/amenityIcons'
import { FavoriteButton, HotelCard, HotelCardSkeleton } from '@/features/catalog/HotelCard'
import { useHotel, useSimilarHotels } from '@/features/catalog/queries'
import { parseSearch, toSearchString } from '@/features/search/searchParams'
import { useCarousel } from '@/hooks/useCarousel'
import { useLocalize } from '@/i18n/useLocalize'
import { setMetaDescription } from '@/app/hooks'
import { formatNumber } from '@/lib/format'
import { cn } from '@/lib/cn'
import { BookingCard } from './hotel/BookingCard'
import { Gallery } from './hotel/Gallery'
import { ReviewsSection } from './hotel/ReviewsSection'
import { RoomCard } from './hotel/RoomCard'

const TABS = ['overview', 'rooms', 'about', 'reviews']
const CARD_SLIDE = 'basis-[85%] sm:basis-1/2 lg:basis-1/3 xl:basis-1/4'

/** Highlights the tab of the section currently in view. */
function useActiveSection(ids, ready) {
  const [active, setActive] = useState(ids[0])
  useEffect(() => {
    if (!ready) return
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: '-120px 0px -55% 0px' },
    )
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [ids, ready])
  return active
}

function DetailsSkeleton() {
  return (
    <div className="container-site flex flex-col gap-6 pt-8 pb-16">
      <Skeleton className="h-5 w-64" />
      <Skeleton className="h-[366px] w-full rounded-xl" />
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="flex flex-col gap-4">
          <Skeleton className="h-8 w-1/2" />
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-24 w-full" />
        </div>
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    </div>
  )
}

function SimilarHotels({ hotelId, search }) {
  const { t } = useTranslation()
  const carousel = useCarousel()
  const { data, isPending, isError, refetch } = useSimilarHotels(hotelId)
  return (
    <section className="flex flex-col gap-4">
      <SectionHeading
        eyebrow={t('hotelPage.similarEyebrow')}
        title={<Trans i18nKey="hotelPage.similarTitle" components={{ hl: <Highlight /> }} />}
        description={t('hotelPage.similarText')}
        actions={<CarouselArrows carousel={carousel} className="self-end" />}
      />
      {isError ? (
        <QueryError onRetry={refetch} />
      ) : (
        <Carousel carousel={carousel} slideClassName={CARD_SLIDE} className="-mx-3 px-3">
          {isPending
            ? Array.from({ length: 4 }, (_, i) => <HotelCardSkeleton key={i} />)
            : data.map((hotel) => <HotelCard key={hotel.id} hotel={hotel} search={search} />)}
        </Carousel>
      )}
    </section>
  )
}

export default function HotelDetailsPage() {
  const { hotelId } = useParams()
  const { t, i18n } = useTranslation()
  const localize = useLocalize()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [showPolicies, setShowPolicies] = useState(false)
  const roomsCarousel = useCarousel()
  const { data: hotel, isPending, isError, error, refetch } = useHotel(hotelId)
  const active = useActiveSection(TABS, Boolean(hotel))

  const search = parseSearch(params)
  const booking = { ...search, roomId: params.get('room') ?? '' }
  const name = hotel ? localize(hotel.name) : ''

  // "Royal Palm Resort, Dubai | Stayora" (requirements doc, section 6.4).
  const place = hotel ? localize(hotel.destination.name) : ''
  const description = hotel ? localize(hotel.description) : ''
  useEffect(() => {
    if (!name) return
    document.title = `${name}, ${place} | Stayora`
    setMetaDescription(description)
  }, [name, place, description])

  if (isPending) return <DetailsSkeleton />
  if (isError) {
    return (
      <div className="container-site flex flex-col items-center gap-4 py-24 text-center">
        {error?.status === 404 ? (
          <>
            <h1 className="text-3xl font-bold text-navy">{t('hotelPage.notFoundTitle')}</h1>
            <p className="text-muted">{t('hotelPage.notFoundText')}</p>
            <Button to="/hotels">{t('hotelsPage.allHotels')}</Button>
          </>
        ) : (
          <QueryError onRetry={refetch} />
        )}
      </div>
    )
  }

  const changeBooking = (patch) => {
    const next = { ...booking, ...patch }
    const qs = new URLSearchParams(toSearchString({ ...next, destination: '', q: '' }))
    if (next.roomId) qs.set('room', next.roomId)
    setParams(qs, { replace: true, preventScrollReset: true })
  }

  const selectRoom = (roomId) => {
    changeBooking({ roomId })
    document.getElementById('booking-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  const book = (room) => {
    const qs = new URLSearchParams(toSearchString({ ...booking, destination: '', q: '' }))
    qs.set('hotel', hotel.id)
    qs.set('room', room.id)
    navigate(`/booking/add-ons?${qs}`)
  }

  const selectedRoomId = booking.roomId || hotel.rooms[0].id
  const cardSearch = toSearchString({ ...search, destination: '', q: '' })
  const anyFreeCancel = hotel.rooms.find((r) => r.freeCancellationHours)
  const anyPayLater = hotel.rooms.some((r) => r.payAtProperty)

  return (
    <div className="container-site flex flex-col gap-16 pt-8 pb-20 lg:pt-10">
      <div id="overview" className="flex scroll-mt-28 flex-col gap-6">
        <Breadcrumbs
          items={[
            { label: t('nav.home'), to: '/' },
            { label: t('nav.hotels'), to: '/hotels' },
            { label: localize(hotel.destination.name), to: `/hotels?destination=${hotel.destination.slug}` },
            { label: name },
          ]}
        />
        <nav aria-label={t('hotelPage.sections')} className="-mx-4 overflow-x-auto border-b border-line px-4 sm:mx-0 sm:px-0">
          <ul className="flex gap-8">
            {TABS.map((tab) => (
              <li key={tab}>
                <a
                  href={`#${tab}`}
                  aria-current={active === tab ? 'location' : undefined}
                  className={cn(
                    'block border-b-2 pb-3 text-lg whitespace-nowrap transition-colors',
                    active === tab ? 'border-primary font-bold text-primary' : 'border-transparent text-muted hover:text-primary',
                  )}
                >
                  {t(`hotelPage.tabs.${tab}`)}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <Gallery images={hotel.gallery} name={name} />
      </div>

      <div className="grid items-start gap-10 lg:grid-cols-[1fr_380px]">
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-3">
            <div className="flex items-start justify-between gap-4">
              <h1 className="text-3xl font-bold text-navy">{name}</h1>
              <FavoriteButton hotelId={hotel.id} className="bg-surface! text-navy! hover:bg-line!" />
            </div>
            <p className="flex flex-wrap items-center gap-2 text-subtle">
              <Stars count={hotel.stars} />
              <Star className="size-4 fill-star text-star" aria-hidden />
              <span className="font-semibold text-ink">{formatNumber(hotel.rating, i18n.language)}</span>
              <a href="#reviews" className="hover:text-primary hover:underline">
                ({t('hotel.reviews', { count: hotel.reviewCount })})
              </a>
            </p>
            <p className="flex items-center gap-1.5 text-subtle">
              <MapPin className="size-5" aria-hidden />
              {localize(hotel.destination.name)}, {localize(hotel.destination.country)}
            </p>
          </div>

          <section id="about" data-reveal className="flex scroll-mt-28 flex-col gap-4">
            <h2 className="text-2xl font-bold text-navy">{t('hotelPage.description')}</h2>
            <p className="leading-relaxed text-muted">{localize(hotel.description)}</p>
            <button
              type="button"
              onClick={() => setShowPolicies((s) => !s)}
              aria-expanded={showPolicies}
              aria-controls="hotel-policies"
              className="flex items-center gap-1 self-start text-lg text-navy hover:text-primary"
            >
              {showPolicies ? t('hotelPage.showLess') : t('hotelPage.learnMore')}
              <ChevronDown className={cn('size-5 transition-transform', showPolicies && 'rotate-180')} aria-hidden />
            </button>
            {showPolicies && (
              <ul id="hotel-policies" className="grid gap-3 rounded-2xl bg-surface p-5 text-sm text-navy sm:grid-cols-2">
                <li className="flex items-center gap-2">
                  <Clock className="size-4 text-primary" aria-hidden />
                  {t('hotelPage.checkInFrom', { time: hotel.checkIn })}
                </li>
                <li className="flex items-center gap-2">
                  <Clock className="size-4 text-primary" aria-hidden />
                  {t('hotelPage.checkOutUntil', { time: hotel.checkOut })}
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="size-4 text-primary" aria-hidden />
                  {anyFreeCancel ? t('hotelPage.cancelPolicy', { count: anyFreeCancel.freeCancellationHours }) : t('booking.nonRefundable')}
                </li>
                {anyPayLater && (
                  <li className="flex items-center gap-2">
                    <CreditCard className="size-4 text-primary" aria-hidden />
                    {t('hotelPage.payLaterPolicy')}
                  </li>
                )}
              </ul>
            )}
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="text-2xl font-bold text-navy">{t('hotelPage.facilities')}</h2>
            <ul className="flex flex-wrap gap-3">
              {hotel.amenities.map((key) => {
                const Icon = AMENITY_ICONS[key]
                return (
                  <li key={key} data-reveal="scale" className="flex h-11 items-center gap-2 rounded-full border border-muted px-4 text-muted transition-colors hover:border-primary hover:text-primary">
                    {Icon && <Icon className="size-5" aria-hidden />}
                    {t(`amenities.${key}`)}
                  </li>
                )
              })}
            </ul>
          </section>
        </div>

        <aside id="booking-card" className="lg:sticky lg:top-28">
          <BookingCard hotel={hotel} booking={{ ...booking, roomId: selectedRoomId }} onChange={changeBooking} onBook={book} />
        </aside>
      </div>

      <section id="rooms" className="flex scroll-mt-28 flex-col gap-4">
        <SectionHeading
          title={t('hotelPage.roomsTitle')}
          description={t('hotelPage.roomsText')}
          actions={<CarouselArrows carousel={roomsCarousel} className="self-end" />}
        />
        <Carousel carousel={roomsCarousel} slideClassName={CARD_SLIDE} className="-mx-3 px-3">
          {hotel.rooms.map((room) => (
            <RoomCard key={room.id} room={room} selected={room.id === selectedRoomId} onSelect={() => selectRoom(room.id)} />
          ))}
        </Carousel>
      </section>

      <section id="reviews" className="flex scroll-mt-28 flex-col gap-6">
        <SectionHeading title={t('hotelPage.reviewsTitle')} />
        <ReviewsSection hotel={hotel} />
      </section>

      <SimilarHotels hotelId={hotel.id} search={cardSearch} />
    </div>
  )
}
