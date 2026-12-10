import { useTranslation } from 'react-i18next'
import { Check, Minus, Plane, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ADD_ON_ICONS, FALLBACK_ADD_ON_ICON } from '@/features/booking/addOnIcons'
import { useLocalize } from '@/i18n/useLocalize'
import { useMoney } from '@/hooks/useMoney'
import { cn } from '@/lib/cn'

function Stepper({ value, max, onChange, label }) {
  const { t } = useTranslation()
  return (
    <div className="flex items-center gap-1 rounded-full border border-line-strong p-1" role="group" aria-label={label}>
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        aria-label={value === 1 ? t('bookingFlow.addOn.remove') : t('bookingFlow.addOn.fewer')}
        className="flex size-8 items-center justify-center rounded-full text-navy hover:bg-surface"
      >
        {value === 1 ? <Trash2 className="size-4" aria-hidden /> : <Minus className="size-4" aria-hidden />}
      </button>
      <output aria-live="polite" className="min-w-16 text-center text-sm font-semibold text-navy">
        {t('bookingFlow.people', { count: value })}
      </output>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label={t('bookingFlow.addOn.more')}
        className="flex size-8 items-center justify-center rounded-full text-navy hover:bg-surface disabled:opacity-40"
      >
        <Plus className="size-4" aria-hidden />
      </button>
    </div>
  )
}

/**
 * One add-on. Per-person services turn "Add" into a people counter; others become "Added ✓" with a remove button.
 * selection: undefined when not chosen, else { quantity?, details? }.
 */
export function AddOnCard({ item, selection, guests, onAdd, onChange, onRemove, onEditFlight }) {
  const { t } = useTranslation()
  const localize = useLocalize()
  const money = useMoney()
  const Icon = ADD_ON_ICONS[item.icon] ?? FALLBACK_ADD_ON_ICON
  const title = localize(item.title)
  const perPerson = item.unit !== 'trip'
  const added = Boolean(selection)

  return (
    <li
      data-reveal
      className={cn(
        'flex flex-col gap-4 rounded-2xl border bg-white p-5 transition-[border-color,box-shadow,translate] duration-300 hover:-translate-y-0.5',
        added ? 'border-primary shadow-[0_0_0_1px_var(--color-primary)]' : 'border-line',
      )}
    >
      <div className="flex gap-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
          <Icon className="size-6" aria-hidden />
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <h3 className="font-bold text-navy">{title}</h3>
          <p className="text-sm text-muted">{localize(item.description)}</p>
        </div>
      </div>

      {added && selection.details && (
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl bg-surface px-3 py-2 text-sm text-navy">
          <Plane className="size-4 shrink-0" aria-hidden />
          <span dir="ltr">{selection.details.flightNumber}</span>
          <span aria-hidden>·</span>
          <span>{t('bookingFlow.flight.arrivesAt', { time: selection.details.arrivalTime })}</span>
          <button type="button" onClick={onEditFlight} className="ms-auto font-semibold text-primary hover:underline">
            {t('bookingFlow.flight.edit')}
          </button>
        </p>
      )}

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
        <p>
          <span className="text-lg font-bold text-navy">{money(item.price)}</span>
          <span className="text-sm text-subtle"> / {t(`bookingFlow.units.${item.unit}`)}</span>
        </p>

        {!added && (
          <Button variant="outline" size="sm" onClick={onAdd} aria-label={t('bookingFlow.addOn.addNamed', { name: title })}>
            <Plus className="size-4" aria-hidden />
            {t('bookingFlow.addOn.add')}
          </Button>
        )}
        {added && perPerson && (
          <Stepper
            value={selection.quantity}
            max={guests}
            label={t('bookingFlow.addOn.peopleFor', { name: title })}
            onChange={(n) => (n < 1 ? onRemove() : onChange({ ...selection, quantity: n }))}
          />
        )}
        {added && !perPerson && (
          <div className="flex items-center gap-2">
            <span className="inline-flex h-9 items-center gap-1.5 rounded-full bg-success/10 px-4 text-sm font-semibold text-success">
              <Check className="size-4" aria-hidden />
              {t('bookingFlow.addOn.added')}
            </span>
            <button
              type="button"
              onClick={onRemove}
              aria-label={t('bookingFlow.addOn.removeNamed', { name: title })}
              className="flex size-9 items-center justify-center rounded-full text-muted hover:bg-surface hover:text-danger"
            >
              <Trash2 className="size-4" aria-hidden />
            </button>
          </div>
        )}
      </div>
    </li>
  )
}
