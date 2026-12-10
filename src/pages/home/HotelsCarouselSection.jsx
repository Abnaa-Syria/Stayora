import { Carousel, CarouselArrows } from '@/components/ui/Carousel'
import { useCarousel } from '@/hooks/useCarousel'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { QueryError } from '@/components/ui/QueryError'
import { HotelCard, HotelCardSkeleton } from '@/features/catalog/HotelCard'
import { useHotels } from '@/features/catalog/queries'

const SLIDE = 'basis-[85%] sm:basis-1/2 lg:basis-1/3 xl:basis-1/4'

/** A heading with arrows and a row of hotel cards (weekend deals, recommended). */
export function HotelsCarouselSection({ eyebrow, title, description, query }) {
  const carousel = useCarousel()
  const { data, isPending, isError, refetch } = useHotels({ pageSize: 8, ...query })

  return (
    <section className="container-site flex flex-col gap-4 py-16">
      <SectionHeading eyebrow={eyebrow} title={title} description={description} actions={<CarouselArrows carousel={carousel} className="self-end" />} />
      {isError ? (
        <QueryError onRetry={refetch} />
      ) : (
        <Carousel carousel={carousel} slideClassName={SLIDE} className="-mx-3 px-3">
          {isPending
            ? Array.from({ length: 4 }, (_, i) => <HotelCardSkeleton key={i} />)
            : data.items.map((hotel) => <HotelCard key={hotel.id} hotel={hotel} />)}
        </Carousel>
      )}
    </section>
  )
}
