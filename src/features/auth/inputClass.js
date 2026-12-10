import { cn } from '@/lib/cn'

export function inputClass(invalid) {
  return cn(
    'h-12 w-full rounded-xl border bg-white px-4 text-base text-ink outline-none transition-colors placeholder:text-subtle',
    'focus:border-primary focus:ring-2 focus:ring-primary/20',
    invalid ? 'border-danger' : 'border-line-strong',
  )
}
