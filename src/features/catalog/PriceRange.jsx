import { useTranslation } from 'react-i18next'
import { useMoney } from '@/hooks/useMoney'
import { PRICE_BOUNDS } from './filters'

const thumb =
  'pointer-events-none absolute inset-0 h-4 w-full appearance-none bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-primary [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary'

/** Two-thumb price slider built from two native range inputs (keyboard and screen reader friendly). */
export function PriceRange({ min, max, onChange }) {
  const { t } = useTranslation()
  const money = useMoney()
  const { min: lo, max: hi, step } = PRICE_BOUNDS
  const pct = (v) => ((v - lo) / (hi - lo)) * 100

  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between text-sm">
        <span className="text-muted">{money(min)}</span>
        <span className="font-bold text-navy">{max >= hi ? `${money(hi)}+` : money(max)}</span>
      </div>
      <div className="relative h-4">
        <span className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-line" />
        <span
          className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-primary"
          style={{ insetInlineStart: `${pct(min)}%`, insetInlineEnd: `${100 - pct(max)}%` }}
        />
        <input
          type="range"
          className={thumb}
          min={lo}
          max={hi}
          step={step}
          value={min}
          aria-label={t('filters.minPrice')}
          aria-valuetext={money(min)}
          onChange={(e) => onChange({ min: Math.min(Number(e.target.value), max), max })}
        />
        <input
          type="range"
          className={thumb}
          min={lo}
          max={hi}
          step={step}
          value={max}
          aria-label={t('filters.maxPrice')}
          aria-valuetext={max >= hi ? `${money(hi)}+` : money(max)}
          onChange={(e) => onChange({ min, max: Math.max(Number(e.target.value), min) })}
        />
      </div>
    </div>
  )
}
