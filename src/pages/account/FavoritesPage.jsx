import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Heart } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { QueryError } from '@/components/ui/QueryError'
import { HotelCard, HotelCardSkeleton } from '@/features/catalog/HotelCard'
import { useHotelsByIds } from '@/features/catalog/queries'
import { useFavorites } from '@/store/favorites'
import { EmptyState, PageTitle } from './BookingCard'

/** Saved hotels (requirements doc, section 5.6). Removing one shows a toast with Undo (see FavoriteButton). */
export default function FavoritesPage() {
  const { t } = useTranslation()
  const ids = useFavorites((s) => s.ids)
  // Cards are fetched once for the ids saved when the page opened: removing one here only hides it,
  // and Undo brings back a card that is already loaded.
  const [fetchIds] = useState(ids)
  const { data, isPending, isError, refetch } = useHotelsByIds(fetchIds)
  const hotels = (data ?? []).filter((h) => ids.includes(h.id)).sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id))

  return (
    <>
      <PageTitle subtitle={ids.length ? t('favorites.count', { count: ids.length }) : undefined}>{t('account.favorites')}</PageTitle>
      {!ids.length ? (
        <EmptyState icon={Heart} title={t('favorites.empty.title')} text={t('favorites.empty.text')} action={<Button to="/hotels">{t('favorites.empty.cta')}</Button>} />
      ) : isError ? (
        <QueryError onRetry={refetch} />
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {isPending && !data
            ? ids.map((id) => (
                <li key={id}>
                  <HotelCardSkeleton />
                </li>
              ))
            : hotels.map((h) => (
                <li key={h.id}>
                  <HotelCard hotel={h} />
                </li>
              ))}
        </ul>
      )}
    </>
  )
}
