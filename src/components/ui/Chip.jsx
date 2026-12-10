import { cn } from '@/lib/cn'

/** Filter chip from the design: outlined pill, blue tint when selected. */
export function Chip({ selected, className, children, ...props }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        'inline-flex h-12 shrink-0 items-center justify-center rounded-[20px] border px-5 text-base whitespace-nowrap transition-colors',
        selected ? 'border-primary bg-primary/5 font-bold text-primary' : 'border-muted text-muted hover:border-primary hover:text-primary',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}
