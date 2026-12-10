import { cn } from '@/lib/cn'

export function Skeleton({ className }) {
  return (
    <div
      aria-hidden
      className={cn(
        'animate-[shimmer_1.6s_ease-in-out_infinite] rounded-xl bg-[linear-gradient(90deg,var(--color-surface)_30%,#fafafa_50%,var(--color-surface)_70%)] bg-[length:200%_100%]',
        className,
      )}
    />
  )
}
