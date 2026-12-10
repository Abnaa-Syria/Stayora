import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/cn'

/** The new text of a box: with one digit already there, keep only the one just typed. */
const typed = (text, previous) => (previous && text.length === 2 ? (text[0] === previous ? text[1] : text[0]) : text)

/**
 * One box per digit. Typing moves forward, Backspace moves back, and pasting
 * a whole code fills every box. `value` is a string of digits.
 */
export function OtpInput({ length, value, onChange, onComplete, invalid, disabled, describedBy }) {
  const { t } = useTranslation()
  const refs = useRef([])
  const digits = Array.from({ length }, (_, i) => value[i] ?? '')

  const setFrom = (index, text) => {
    const clean = text.replace(/\D/g, '')
    if (!clean) return
    const next = (value.slice(0, index) + clean).slice(0, length)
    onChange(next)
    refs.current[Math.min(next.length, length - 1)]?.focus()
    if (next.length === length) onComplete?.(next)
  }

  const onKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      e.preventDefault()
      if (digits[index]) onChange(value.slice(0, index) + value.slice(index + 1))
      else if (index > 0) {
        onChange(value.slice(0, index - 1))
        refs.current[index - 1]?.focus()
      }
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      // Boxes always run left to right (codes are read as numbers), in both languages.
      e.preventDefault()
      refs.current[index + (e.key === 'ArrowRight' ? 1 : -1)]?.focus()
    }
  }

  return (
    <div dir="ltr" role="group" aria-label={t('auth.codeLabel')} className="flex justify-center gap-2 sm:gap-3">
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => (refs.current[i] = el)}
          type="text"
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          maxLength={length}
          value={digit}
          disabled={disabled}
          aria-label={t('auth.digit', { number: i + 1, total: length })}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          onChange={(e) => setFrom(i, typed(e.target.value, digit))}
          onPaste={(e) => {
            e.preventDefault()
            setFrom(0, e.clipboardData.getData('text'))
          }}
          onKeyDown={(e) => onKeyDown(i, e)}
          onFocus={(e) => e.target.select()}
          className={cn(
            'size-12 rounded-xl border text-center text-2xl font-bold text-navy outline-none transition-colors sm:size-14',
            'focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:bg-surface',
            invalid ? 'border-danger' : digit ? 'border-primary' : 'border-line-strong',
          )}
        />
      ))}
    </div>
  )
}
