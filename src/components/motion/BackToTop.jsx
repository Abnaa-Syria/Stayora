import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowUp } from 'lucide-react'
import { cn } from '@/lib/cn'

const R = 20
const CIRCUMFERENCE = 2 * Math.PI * R

/** Appears after scrolling a screen down; its ring fills as the page is read. */
export function BackToTop() {
  const { t } = useTranslation()
  const [progress, setProgress] = useState(0)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const max = document.documentElement.scrollHeight - innerHeight
      setProgress(max > 0 ? scrollY / max : 0)
      setVisible(scrollY > innerHeight * 0.8)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0 })}
      aria-label={t('common.backToTop')}
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      className={cn(
        'fixed end-4 bottom-4 z-30 flex size-12 items-center justify-center rounded-full bg-white text-primary shadow-[0_8px_24px_rgba(7,31,69,0.18)] transition-[opacity,translate,scale] duration-300 hover:scale-110 max-lg:bottom-24 lg:end-6 lg:bottom-6 print:hidden',
        visible ? 'opacity-100' : 'pointer-events-none translate-y-4 opacity-0',
      )}
    >
      <svg viewBox="0 0 48 48" className="absolute inset-0 size-full -rotate-90" aria-hidden>
        <circle cx="24" cy="24" r={R} fill="none" stroke="var(--color-primary-soft)" strokeWidth="3" />
        <circle cx="24" cy="24" r={R} fill="none" stroke="var(--color-primary)" strokeWidth="3" strokeLinecap="round" strokeDasharray={CIRCUMFERENCE} strokeDashoffset={CIRCUMFERENCE * (1 - progress)} />
      </svg>
      <ArrowUp className="relative size-5" aria-hidden />
    </button>
  )
}
