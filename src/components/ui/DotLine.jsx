import { cn } from '@/lib/cn'

/** The underline from the design: a thin line with a dot at each end. */
export function DotLine({ className }) {
  return (
    <span aria-hidden className={cn('relative block h-2.5 w-full text-primary', className)}>
      <span className="absolute inset-x-1 top-1/2 h-0.5 -translate-y-1/2 bg-current" />
      <span className="absolute start-0 top-0 size-2.5 rounded-full bg-current" />
      <span className="absolute end-0 top-0 size-2.5 rounded-full bg-current" />
    </span>
  )
}
