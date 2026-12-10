import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { useLocalize } from '@/i18n/useLocalize'
import { useMoney } from '@/hooks/useMoney'
import { formatNumber } from '@/lib/format'
import { cn } from '@/lib/cn'

export function RoomCard({ room, selected, onSelect }) {
  const { t, i18n } = useTranslation()
  const localize = useLocalize()
  const money = useMoney()
  const name = localize(room.name)
  return (
    <article
      data-reveal
      className={cn(
        'flex h-full flex-col overflow-hidden rounded-[20px] bg-white shadow-[0_0_24px_rgba(15,106,229,0.12)] transition-[translate,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(15,106,229,0.2)]',
        selected && 'ring-2 ring-primary',
      )}
    >
      <img src={room.image} alt={name} loading="lazy" className="h-56 w-full object-cover" />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <h3 className="text-lg font-bold text-ink">{name}</h3>
        <p className="flex flex-wrap items-center gap-x-2 text-sm text-subtle">
          <span>{t('room.guests', { count: room.maxGuests })}</span>
          <span aria-hidden>•</span>
          <span>{t(`room.beds.${room.bed}`)}</span>
          <span aria-hidden>•</span>
          <span>
            {formatNumber(room.sizeM2, i18n.language)} {t('room.m2')}
          </span>
        </p>
        {room.available <= 3 && <p className="text-sm font-semibold text-danger">{t('hotel.roomsLeft', { count: room.available })}</p>}
        <div className="mt-auto flex items-end justify-between gap-3 pt-2">
          <div className="flex flex-col">
            {room.originalPrice && <span className="text-sm text-subtle line-through">{money(room.originalPrice)}</span>}
            <span className="text-xl font-bold text-primary">{money(room.price)}</span>
            <span className="text-sm text-subtle">{t('hotel.perNight')}</span>
          </div>
          <Button size="lg" variant={selected ? 'outline' : 'primary'} onClick={onSelect} aria-pressed={selected} aria-label={t('room.selectName', { name })}>
            {selected ? t('room.selected') : t('room.select')}
          </Button>
        </div>
      </div>
    </article>
  )
}
