import { Skeleton } from '@/components/ui/Skeleton'
import { cn } from '@/lib/cn'
import { DestinationTile } from './DestinationTile'

// Column spans on a 12-column grid, repeating every 9 tiles: 3 tiles, then 4, then 2 (as in the design).
const SPANS = ['lg:col-span-4', 'lg:col-span-4', 'lg:col-span-4', 'lg:col-span-3', 'lg:col-span-3', 'lg:col-span-3', 'lg:col-span-3', 'lg:col-span-6', 'lg:col-span-6']

export function DestinationMosaic({ destinations, loading }) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-12 lg:gap-6">
        {SPANS.map((span, i) => (
          <Skeleton key={i} className={cn('h-44 rounded-3xl sm:h-[216px]', span)} />
        ))}
      </div>
    )
  }
  const uniform = destinations.length % 9 !== 0
  return (
    <ul className={cn('grid grid-cols-2 gap-4 lg:gap-6', uniform ? 'lg:grid-cols-3' : 'lg:grid-cols-12')}>
      {destinations.map((d, i) => (
        <li
          key={d.slug}
          className={cn(
            !uniform && SPANS[i % 9],
            // A lone last tile on mobile takes the full row.
            i === destinations.length - 1 && destinations.length % 2 === 1 && 'max-lg:col-span-2',
          )}
        >
          <DestinationTile destination={d} />
        </li>
      ))}
    </ul>
  )
}
