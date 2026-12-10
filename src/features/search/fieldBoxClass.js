import { cn } from '@/lib/cn'

export function fieldBoxClass(tone) {
  return cn(
    'flex h-12 w-full min-w-0 items-center rounded-xl border px-3 text-start text-base transition-colors',
    tone === 'glass'
      ? 'border-line-strong text-white placeholder:text-white/80 hover:border-white focus-visible:border-white'
      : 'border-line-strong text-ink placeholder:text-subtle hover:border-primary',
  )
}
