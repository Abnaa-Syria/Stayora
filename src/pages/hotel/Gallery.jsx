import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronLeft, ChevronRight, Images, X } from 'lucide-react'
import { formatNumber } from '@/lib/format'

/** One large photo and four small ones; any photo opens the full gallery. */
export function Gallery({ images, name }) {
  const { t, i18n } = useTranslation()
  const dialogRef = useRef(null)
  const [index, setIndex] = useState(null)
  const count = images.length
  const go = (step) => setIndex((i) => (i + step + count) % count)

  useEffect(() => {
    const dialog = dialogRef.current
    if (index !== null && !dialog.open) dialog.showModal()
    if (index === null && dialog.open) dialog.close()
  }, [index])

  const onKeyDown = (e) => {
    const rtl = i18n.dir() === 'rtl'
    if (e.key === 'ArrowRight') go(rtl ? -1 : 1)
    if (e.key === 'ArrowLeft') go(rtl ? 1 : -1)
  }

  const tile = (i, className) => (
    <button type="button" onClick={() => setIndex(i)} className={`group relative overflow-hidden rounded-xl ${className}`} aria-label={t('gallery.open', { number: i + 1, name })}>
      <img src={images[i]} alt="" loading={i ? 'lazy' : 'eager'} className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
    </button>
  )

  return (
    <>
      <div className="relative grid h-72 grid-cols-4 grid-rows-2 gap-3 sm:h-[366px] lg:gap-4">
        {tile(0, 'col-span-4 row-span-2 md:col-span-2')}
        {images.slice(1, 5).map((_, k) => (
          <div key={k} className="relative hidden md:block">
            {tile(k + 1, 'size-full')}
            {k === 3 && count > 5 && (
              <span className="pointer-events-none absolute end-3 bottom-3 flex items-center gap-1.5 rounded-lg bg-navy/70 px-3 py-1.5 text-lg font-bold text-white">
                <Images className="size-5" aria-hidden />
                {formatNumber(count - 5, i18n.language)}+
              </span>
            )}
          </div>
        ))}
        <button type="button" onClick={() => setIndex(0)} className="absolute end-3 bottom-3 flex items-center gap-1.5 rounded-lg bg-navy/70 px-3 py-1.5 text-sm font-semibold text-white md:hidden">
          <Images className="size-4" aria-hidden />
          {t('gallery.all', { count })}
        </button>
      </div>

      <dialog
        ref={dialogRef}
        onClose={() => setIndex(null)}
        onKeyDown={onKeyDown}
        aria-label={t('gallery.title', { name })}
        className="m-auto max-h-none max-w-none bg-transparent p-0 backdrop:bg-black/85"
      >
        {index !== null && (
          <div className="flex w-[min(92vw,1100px)] flex-col gap-3">
            <div className="flex items-center justify-between text-white">
              <span aria-live="polite">{t('gallery.position', { current: formatNumber(index + 1, i18n.language), total: formatNumber(count, i18n.language) })}</span>
              <button type="button" onClick={() => setIndex(null)} aria-label={t('common.close')} className="rounded-full p-2 hover:bg-white/10">
                <X className="size-6" aria-hidden />
              </button>
            </div>
            <div className="relative">
              <img src={images[index]} alt={t('gallery.photoOf', { number: index + 1, name })} className="max-h-[75vh] w-full rounded-xl object-contain" />
              <button type="button" onClick={() => go(-1)} aria-label={t('common.previous')} className="absolute start-3 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-navy">
                <ChevronLeft className="size-6 rtl:-scale-x-100" aria-hidden />
              </button>
              <button type="button" onClick={() => go(1)} aria-label={t('common.next')} className="absolute end-3 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-navy">
                <ChevronRight className="size-6 rtl:-scale-x-100" aria-hidden />
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  )
}
