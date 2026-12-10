import { Trans, useTranslation } from 'react-i18next'
import { BadgePercent, CalendarCheck, HeartHandshake, MapPinned, PartyPopper, Search, ShieldCheck, Sparkles } from 'lucide-react'
import heroImage from '@/assets/destinations/giza.webp'
import storyImage from '@/assets/destinations/dahab.webp'
import ctaImage from '@/assets/home/deals-banner.webp'
import { PageHero } from '@/components/layout/PageHero'
import { Button } from '@/components/ui/Button'
import { Highlight, SectionHeading } from '@/components/ui/SectionHeading'
import { useDestinations } from '@/features/catalog/queries'
import { useInView } from '@/hooks/useInView'
import { useTween } from '@/hooks/useTween'
import { formatNumber } from '@/lib/format'
import { PRICING } from '@/lib/config'

const STEPS = [
  { key: 'search', icon: Search },
  { key: 'book', icon: CalendarCheck },
  { key: 'enjoy', icon: PartyPopper },
]

const VALUES = [
  { key: 'transparent', icon: BadgePercent },
  { key: 'care', icon: HeartHandshake },
  { key: 'local', icon: MapPinned },
  { key: 'secure', icon: ShieldCheck },
]

const IN_VIEW = { threshold: 0.5 }

function Stat({ value, suffix = '', label, start }) {
  const { i18n } = useTranslation()
  const shown = useTween(value ?? 0, { from: 0, duration: 1400, start: start && value != null })
  return (
    <div className="flex flex-col items-center gap-1 text-center">
      <span className="text-4xl font-bold text-white tabular-nums sm:text-5xl">
        <span aria-hidden>
          {formatNumber(Math.round(shown), i18n.language)}
          {suffix}
        </span>
        <span className="sr-only">
          {value}
          {suffix}
        </span>
      </span>
      <span className="text-sm text-white/80 sm:text-base">{label}</span>
    </div>
  )
}

/** Counts that roll up when they scroll into view; taken from the live catalog. */
function Stats() {
  const { t } = useTranslation()
  const { data } = useDestinations()
  const [ref, inView] = useInView(IN_VIEW)
  const hotels = data?.reduce((sum, d) => sum + d.hotelCount, 0)
  return (
    <section className="container-site -mt-14 relative z-10" aria-label={t('about.stats.label')}>
      <div ref={ref} data-reveal className="grid grid-cols-3 gap-4 rounded-3xl bg-gradient-to-r from-primary-dark to-primary px-4 py-8 shadow-[0_24px_60px_rgba(6,53,151,0.35)] sm:px-10">
        <Stat value={hotels} suffix="+" label={t('about.stats.hotels')} start={inView} />
        <Stat value={data?.length} label={t('about.stats.destinations')} start={inView} />
        <Stat value={PRICING.memberDiscountRate * 100} suffix="%" label={t('about.stats.discount')} start={inView} />
      </div>
    </section>
  )
}

/** About us (requirements doc, section 5.9). The text is a draft until the team sends the final copy. */
export default function AboutPage() {
  const { t } = useTranslation()

  return (
    <>
      <PageHero image={heroImage} eyebrow={t('about.eyebrow')} title={t('about.title')} subtitle={t('about.subtitle')} className="pb-10" />
      <Stats />

      <section className="container-site grid items-center gap-10 py-16 lg:grid-cols-2 lg:gap-16 lg:py-24">
        <div data-reveal className="flex flex-col gap-6">
          <SectionHeading eyebrow={t('about.story.eyebrow')} title={<Trans i18nKey="about.story.title" components={{ hl: <Highlight /> }} />} />
          <p className="text-lg text-muted">{t('about.story.p1')}</p>
          <p className="text-lg text-muted">{t('about.story.p2')}</p>
          <div className="rounded-2xl border-s-4 border-primary bg-primary-soft/60 p-5">
            <p className="font-bold text-navy">{t('about.mission.title')}</p>
            <p className="mt-1 text-muted">{t('about.mission.text')}</p>
          </div>
        </div>
        <img data-reveal="scale" src={storyImage} alt={t('about.story.imageAlt')} loading="lazy" className="aspect-[4/3] w-full rounded-[28px] object-cover shadow-[0_24px_60px_rgba(7,31,69,0.18)]" />
      </section>

      <section id="how-we-work" className="scroll-mt-24 bg-surface/60 py-16 lg:py-24">
        <div className="container-site flex flex-col gap-12">
          <SectionHeading align="center" eyebrow={t('about.how.eyebrow')} title={<Trans i18nKey="about.how.title" components={{ hl: <Highlight /> }} />} />
          <ol className="grid gap-10 md:grid-cols-3">
            {STEPS.map(({ key, icon: Icon }, i) => (
              <li key={key} data-reveal className="group flex flex-col items-center gap-5 text-center">
                <span className="relative flex size-40 items-center justify-center rounded-full border-2 border-dashed border-primary transition-transform duration-700 group-hover:rotate-[20deg]">
                  <span className="flex size-32 items-center justify-center rounded-full bg-white text-primary shadow-[0_0_24px_rgba(15,106,229,0.16)] transition-[rotate,scale] duration-700 group-hover:-rotate-[20deg] group-hover:scale-105">
                    <Icon className="size-12" aria-hidden />
                  </span>
                  <span className="absolute -top-1 end-2 flex size-10 items-center justify-center rounded-full bg-accent text-lg font-bold text-navy">{i + 1}</span>
                </span>
                <span className="flex flex-col gap-2">
                  <span className="text-2xl font-bold text-primary">{t(`about.how.steps.${key}.title`)}</span>
                  <span className="max-w-xs text-muted">{t(`about.how.steps.${key}.text`)}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-site flex flex-col gap-12 py-16 lg:py-24">
        <SectionHeading align="center" eyebrow={t('about.values.eyebrow')} title={<Trans i18nKey="about.values.title" components={{ hl: <Highlight /> }} />} />
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map(({ key, icon: Icon }) => (
            <li
              key={key}
              data-reveal
              className="group flex flex-col gap-4 rounded-2xl border border-line bg-white p-6 shadow-[0_0_24px_rgba(15,106,229,0.08)] transition-[translate,box-shadow,border-color] duration-300 hover:-translate-y-1.5 hover:border-primary/30 hover:shadow-[0_18px_40px_rgba(15,106,229,0.18)]"
            >
              <span className="flex size-12 items-center justify-center rounded-xl bg-primary-soft text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-white">
                <Icon className="size-6" aria-hidden />
              </span>
              <h3 className="text-xl font-bold text-navy">{t(`about.values.items.${key}.title`)}</h3>
              <p className="text-muted">{t(`about.values.items.${key}.text`)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-site pb-16 lg:pb-24">
        <div data-reveal="scale" className="relative isolate overflow-hidden rounded-[28px] bg-navy px-6 py-14 text-center text-white sm:px-12">
          <img src={ctaImage} alt="" loading="lazy" className="absolute inset-0 -z-10 size-full object-cover opacity-40" />
          <Sparkles className="mx-auto size-10 animate-float text-accent" aria-hidden />
          <h2 className="mt-4 text-3xl font-bold sm:text-4xl">{t('about.cta.title')}</h2>
          <p className="mx-auto mt-3 max-w-xl text-lg text-white/90">{t('about.cta.text')}</p>
          <Button to="/hotels" variant="light" size="lg" className="mt-8">
            {t('about.cta.button')}
          </Button>
        </div>
      </section>
    </>
  )
}
