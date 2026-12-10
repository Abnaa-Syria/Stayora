import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Star } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useLocalize } from '@/i18n/useLocalize'
import { formatDate, formatNumber } from '@/lib/format'

const SCORE_KEYS = ['cleanliness', 'location', 'service', 'value']

function scoreWord(rating) {
  if (rating >= 4.6) return 'exceptional'
  if (rating >= 4.2) return 'excellent'
  if (rating >= 3.8) return 'veryGood'
  return 'good'
}

export function ReviewsSection({ hotel }) {
  const { t, i18n } = useTranslation()
  const localize = useLocalize()
  const [expanded, setExpanded] = useState(false)
  const lang = i18n.language
  const list = expanded ? hotel.reviews : hotel.reviews.slice(0, 3)

  return (
    <div className="grid gap-8 lg:grid-cols-[300px_1fr]">
      <div className="flex flex-col gap-5 self-start rounded-2xl bg-primary-soft p-6">
        <div className="flex items-center gap-4">
          <span className="flex size-16 items-center justify-center rounded-2xl bg-primary text-2xl font-bold text-white">{formatNumber(hotel.rating, lang)}</span>
          <span className="flex flex-col">
            <span className="text-lg font-bold text-navy">{t(`reviews.words.${scoreWord(hotel.rating)}`)}</span>
            <span className="text-sm text-muted">{t('hotel.reviews', { count: hotel.reviewCount })}</span>
          </span>
        </div>
        <dl className="flex flex-col gap-3">
          {SCORE_KEYS.map((key) => (
            <div key={key} className="flex flex-col gap-1">
              <div className="flex justify-between text-sm">
                <dt className="text-navy">{t(`reviews.scores.${key}`)}</dt>
                <dd className="font-semibold text-navy">{formatNumber(hotel.scores[key], lang)}</dd>
              </div>
              <span className="h-1.5 overflow-hidden rounded-full bg-white" aria-hidden>
                <span className="block h-full rounded-full bg-primary" style={{ width: `${(hotel.scores[key] / 5) * 100}%` }} />
              </span>
            </div>
          ))}
        </dl>
        <p className="text-xs text-muted">{t('reviews.sampleNote')}</p>
      </div>

      <div className="flex flex-col gap-4">
        <ul className="flex flex-col gap-4">
          {list.map((r) => (
            <li key={r.id} data-reveal className="flex flex-col gap-2 rounded-2xl border border-line p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-full bg-surface font-bold text-navy">{r.name[0]}</span>
                  <span className="flex flex-col">
                    <span className="font-semibold text-navy">{r.name}</span>
                    <span className="text-xs text-subtle">
                      {localize(r.country)} · {formatDate(r.date, lang, { day: undefined })}
                    </span>
                  </span>
                </span>
                <span className="flex items-center gap-1 rounded-full bg-surface px-2.5 py-1 text-sm font-semibold text-navy">
                  <Star className="size-4 fill-star text-star" aria-hidden />
                  {formatNumber(r.score, lang)}
                </span>
              </div>
              <h3 className="font-bold text-ink">{localize(r.title)}</h3>
              <p className="text-sm leading-relaxed text-muted">{localize(r.text)}</p>
            </li>
          ))}
        </ul>
        {hotel.reviews.length > 3 && (
          <Button variant="outline" className="self-start" onClick={() => setExpanded((e) => !e)} aria-expanded={expanded}>
            {expanded ? t('reviews.showLess') : t('reviews.showAll', { count: hotel.reviews.length })}
          </Button>
        )}
      </div>
    </div>
  )
}
