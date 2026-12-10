import { cn } from '@/lib/cn'

/** Hero background photo with a slow zoom-out on arrival. Clipped by its own frame, so the hero can stay unclipped for popovers. */
export function HeroImage({ src, className }) {
  return (
    <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
      <img src={src} alt="" fetchPriority="high" className={cn('size-full animate-kenburns object-cover', className)} />
    </div>
  )
}
