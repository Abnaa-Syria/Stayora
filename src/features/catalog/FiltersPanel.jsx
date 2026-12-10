import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Check } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { formatNumber } from '@/lib/format'
import { cn } from '@/lib/cn'
import { AMENITY_FILTERS, PRICE_BOUNDS, PROPERTY_TYPES, STAR_OPTIONS } from './filters'
import { PriceRange } from './PriceRange'

function CheckRow({ label, count, checked, onChange }) {
  const { i18n } = useTranslation()
  const disabled = count === 0 && !checked
  return (
    <label className={cn('flex cursor-pointer items-center justify-between gap-3 py-1', disabled && 'cursor-not-allowed opacity-50')}>
      <span className="flex items-center gap-2.5">
        <span className="relative flex size-[18px] items-center justify-center">
          <input
            type="checkbox"
            checked={checked}
            disabled={disabled}
            onChange={onChange}
            className="peer size-[18px] cursor-pointer appearance-none rounded border border-muted checked:border-primary checked:bg-primary disabled:cursor-not-allowed"
          />
          <Check className="pointer-events-none absolute size-3 text-white opacity-0 peer-checked:opacity-100" strokeWidth={3} aria-hidden />
        </span>
        <span className={cn('text-sm', checked ? 'text-primary' : 'text-ink')}>{label}</span>
      </span>
      {count !== undefined && <span className="text-xs text-subtle">({formatNumber(count, i18n.language)})</span>}
    </label>
  )
}

function Group({ title, children }) {
  return (
    <fieldset className="flex flex-col gap-1 border-b border-line pb-5 last:border-0">
      <legend className="mb-2 text-base font-bold text-navy">{title}</legend>
      {children}
    </fieldset>
  )
}

const toggle = (list, value) => (list.includes(value) ? list.filter((v) => v !== value) : [...list, value])

/**
 * Filter form from the design. Changes stay in a draft until "Apply filters".
 * Remount it (key) when the applied filters change so the draft starts from them.
 */
export function FiltersPanel({ value, facets, onApply, onReset }) {
  const { t } = useTranslation()
  const [draft, setDraft] = useState(value)
  const set = (patch) => setDraft((d) => ({ ...d, ...patch }))
  const dirty = JSON.stringify(draft) !== JSON.stringify(value)
  const active =
    value.types.length + value.stars.length + value.amenities.length > 0 ||
    value.minPrice > PRICE_BOUNDS.min ||
    value.maxPrice < PRICE_BOUNDS.max

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault()
        onApply(draft)
      }}
    >
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-primary">{t('filters.title')}</h2>
        {active && (
          <button type="button" onClick={onReset} className="text-sm text-muted underline-offset-4 hover:text-primary hover:underline">
            {t('filters.reset')}
          </button>
        )}
      </div>

      <Group title={t('filters.price')}>
        <PriceRange min={draft.minPrice} max={draft.maxPrice} onChange={({ min, max }) => set({ minPrice: min, maxPrice: max })} />
      </Group>

      <Group title={t('filters.propertyType')}>
        {PROPERTY_TYPES.map((type) => (
          <CheckRow
            key={type}
            label={t(`propertyTypes.${type}`)}
            count={facets?.types?.[type] ?? 0}
            checked={draft.types.includes(type)}
            onChange={() => set({ types: toggle(draft.types, type) })}
          />
        ))}
      </Group>

      <Group title={t('filters.stars')}>
        {STAR_OPTIONS.map((star) => (
          <CheckRow
            key={star}
            label={t('filters.starCount', { count: star })}
            count={facets?.stars?.[star] ?? 0}
            checked={draft.stars.includes(star)}
            onChange={() => set({ stars: toggle(draft.stars, star) })}
          />
        ))}
      </Group>

      <Group title={t('filters.amenities')}>
        {AMENITY_FILTERS.map((key) => (
          <CheckRow
            key={key}
            label={t(`amenities.${key}`)}
            count={facets?.amenities?.[key] ?? 0}
            checked={draft.amenities.includes(key)}
            onChange={() => set({ amenities: toggle(draft.amenities, key) })}
          />
        ))}
      </Group>

      <Button type="submit" size="lg" variant={dirty ? 'primary' : 'soft'} block>
        {t('filters.apply')}
      </Button>
    </form>
  )
}
