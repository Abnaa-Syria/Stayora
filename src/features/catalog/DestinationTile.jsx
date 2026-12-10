import { Link } from 'react-router'
import { useLocalize } from '@/i18n/useLocalize'
import { cn } from '@/lib/cn'

/** Photo tile with the name on a dark gradient (trending mosaic). Opens the hotel results. */
export function DestinationTile({ destination, className }) {
  const localize = useLocalize()
  const name = localize(destination.name)
  return (
    <Link
      to={`/hotels?destination=${destination.slug}`}
      className={cn('group relative block h-44 overflow-hidden rounded-3xl sm:h-[216px]', className)}
    >
      <img src={destination.image} alt="" loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
      <span className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/60 to-transparent" />
      <span className="absolute start-5 bottom-4 text-xl text-white">{name}</span>
    </Link>
  )
}

/** White card with a framed photo (trip planner). */
export function DestinationCard({ destination, subtitle }) {
  const localize = useLocalize()
  return (
    <Link
      to={`/hotels?destination=${destination.slug}`}
      className="group flex h-full flex-col gap-4 rounded-[20px] bg-white p-4 shadow-[0_0_15px_rgba(15,106,229,0.1)] transition-shadow hover:shadow-[0_0_24px_rgba(15,106,229,0.2)]"
    >
      <div className="h-56 overflow-hidden rounded-[15px] lg:h-[268px]">
        <img src={destination.image} alt="" loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
      </div>
      <div className="flex flex-col gap-1 px-1 pb-1">
        <span className="text-xl font-bold text-ink group-hover:text-primary">{localize(destination.name)}</span>
        <span className="text-sm text-subtle">{subtitle}</span>
      </div>
    </Link>
  )
}
