import { useTween } from '@/hooks/useTween'

/** A number that rolls to its new value (totals, stats). The final value is announced, not every frame. */
export function AnimatedNumber({ value, format = String, duration, className }) {
  const shown = useTween(value, { duration })
  return (
    <span className={className}>
      <span aria-hidden>{format(shown)}</span>
      <span className="sr-only">{format(value)}</span>
    </span>
  )
}
