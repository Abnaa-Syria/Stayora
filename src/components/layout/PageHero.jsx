import { HeroImage } from '@/components/motion/HeroImage'
import { DotLine } from '@/components/ui/DotLine'
import { cn } from '@/lib/cn'

/** Photo hero under the transparent header, in the style of the destinations page. */
export function PageHero({ image, eyebrow, title, subtitle, children, className }) {
  return (
    <section className={cn('relative isolate z-10 bg-navy text-white', className)}>
      <HeroImage src={image} />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-navy/75 via-navy/40 to-navy/10 rtl:bg-gradient-to-l" />
      <div className="container-site flex min-h-[420px] flex-col justify-center gap-4 pt-32 pb-14 lg:min-h-[500px]">
        {eyebrow && (
          <div className="inline-flex w-fit animate-fade-up flex-col gap-2">
            <span className="text-lg uppercase md:text-xl">{eyebrow}</span>
            <DotLine className="text-white" />
          </div>
        )}
        <h1 className="max-w-3xl animate-fade-up text-4xl leading-[1.2] font-bold [animation-delay:120ms] sm:text-5xl lg:text-[56px]">{title}</h1>
        {subtitle && <p className="max-w-2xl animate-fade-up text-base [animation-delay:240ms] md:text-lg">{subtitle}</p>}
        {children}
      </div>
    </section>
  )
}

/** Plain page header for text pages (contact, terms, privacy). */
export function PageHeader({ title, subtitle, children }) {
  return (
    <section className="bg-primary-soft/60">
      <div className="container-site flex flex-col gap-3 py-12 lg:py-16">
        {children}
        <h1 className="animate-fade-up text-3xl font-bold text-navy sm:text-4xl">{title}</h1>
        {subtitle && <p className="max-w-2xl animate-fade-up text-lg text-muted [animation-delay:120ms]">{subtitle}</p>}
      </div>
    </section>
  )
}
