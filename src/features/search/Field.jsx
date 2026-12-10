import { cn } from '@/lib/cn'

/**
 * One search field from the design: accent icon, bold label, bordered box.
 * `tone="glass"` is white text over a photo; `tone="light"` is for white backgrounds.
 */
export function Field({ icon: Icon, label, labelId, htmlFor, tone = 'glass', className, children }) {
  return (
    <div className={cn('relative flex min-w-0 flex-1 items-center gap-4', className)}>
      <Icon className={cn('size-7 shrink-0', tone === 'glass' ? 'text-accent' : 'text-primary')} aria-hidden />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <label id={labelId} htmlFor={htmlFor} className={cn('text-lg font-bold', tone === 'glass' ? 'text-white' : 'text-navy')}>
          {label}
        </label>
        {children}
      </div>
    </div>
  )
}

export function Panel({ className, children, ...props }) {
  return (
    <div
      className={cn('absolute top-full z-40 mt-3 rounded-2xl border border-line bg-white p-4 text-ink shadow-pop', className)}
      {...props}
    >
      {children}
    </div>
  )
}
