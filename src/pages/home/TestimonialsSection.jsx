import { useEffect, useState } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { Trans, useTranslation } from 'react-i18next'
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react'
import { Highlight, SectionHeading } from '@/components/ui/SectionHeading'
import { Skeleton } from '@/components/ui/Skeleton'
import { useTestimonials } from '@/features/catalog/queries'
import { useLocalize } from '@/i18n/useLocalize'
import { cn } from '@/lib/cn'
import bg from '@/assets/home/testimonials-bg.webp'

function Avatar({ src, name }) {
  const initials = name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
  return (
    <span className="absolute -top-16 start-1/2 flex size-[120px] -translate-x-1/2 items-center justify-center overflow-hidden rounded-full border-[6px] border-white bg-primary-soft text-3xl font-bold text-primary shadow-card rtl:translate-x-1/2">
      {src ? <img src={src} alt="" className="size-full object-cover" /> : initials}
    </span>
  )
}

export function TestimonialsSection() {
  const { t } = useTranslation()
  const localize = useLocalize()
  const { data, isPending } = useTestimonials()
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const reduced = useReducedMotion()
  const count = data?.length ?? 0

  // Rotates every 6 s; stops while hovered or focused, and when motion is reduced.
  useEffect(() => {
    if (reduced || paused || count < 2) return
    const id = setInterval(() => setIndex((i) => (i + 1) % count), 6000)
    return () => clearInterval(id)
  }, [reduced, paused, count])
  const go = (step) => setIndex((i) => (i + step + count) % count)
  const item = data?.[index]

  const arrow = 'flex size-10 shrink-0 items-center justify-center rounded-full border border-primary text-primary hover:bg-primary-soft'

  return (
    <section className="relative isolate overflow-hidden bg-[#f7f7f7] py-20 lg:py-24">
      <img src={bg} alt="" aria-hidden className="absolute inset-0 -z-10 hidden size-full object-cover lg:block" />
      <div className="container-site flex flex-col items-center gap-24">
        <SectionHeading align="center" eyebrow={t('home.testimonials.eyebrow')} title={<Trans i18nKey="home.testimonials.title" components={{ hl: <Highlight /> }} />} />

        <div
          data-reveal
          className="flex w-full max-w-[680px] items-center gap-3 sm:gap-6"
          aria-roledescription="carousel"
          aria-label={t('home.testimonials.eyebrow')}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <button type="button" className={cn(arrow, 'max-sm:hidden')} onClick={() => go(-1)} disabled={!count} aria-label={t('common.previous')}>
            <ChevronLeft className="size-5 rtl:-scale-x-100" aria-hidden />
          </button>

          <figure className="relative flex min-h-[277px] flex-1 flex-col items-center gap-4 rounded-[17px] bg-white px-6 pt-20 pb-8 text-center sm:px-12" aria-live="polite">
            {isPending || !item ? (
              <>
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-2/3" />
              </>
            ) : (
              <div key={index} className="flex animate-fade-in flex-col items-center gap-4">
                <Avatar src={item.avatar} name={localize(item.name)} />
                <Quote className="absolute start-6 top-20 size-12 -scale-x-100 fill-line-strong text-line-strong sm:start-10 rtl:scale-x-100" aria-hidden />
                <blockquote className="relative text-base leading-relaxed tracking-[0.05em] text-navy rtl:tracking-normal">
                  {localize(item.text)}
                </blockquote>
                <figcaption className="text-lg font-bold text-navy">
                  {localize(item.name)} <span className="font-normal text-muted">· {localize(item.role)}</span>
                </figcaption>
              </div>
            )}
          </figure>

          <button type="button" className={cn(arrow, 'max-sm:hidden')} onClick={() => go(1)} disabled={!count} aria-label={t('common.next')}>
            <ChevronRight className="size-5 rtl:-scale-x-100" aria-hidden />
          </button>
        </div>

        {count > 1 && (
          <div className="-mt-16 flex gap-2">
            {data.map((d, i) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={t('home.testimonials.goTo', { number: i + 1 })}
                aria-current={i === index}
                className={cn('h-2.5 rounded-full transition-all', i === index ? 'w-8 bg-primary' : 'w-2.5 bg-line-strong')}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
