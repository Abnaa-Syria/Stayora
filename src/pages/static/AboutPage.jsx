import { Trans, useTranslation } from 'react-i18next'
import { BadgePercent, CalendarCheck, HeartHandshake, MapPinned, PartyPopper, Search, ShieldCheck, Sparkles } from 'lucide-react'
import heroImage from '@/assets/destinations/giza.webp'
import storyImage from '@/assets/destinations/dahab.webp'
import ctaImage from '@/assets/home/deals-banner.webp'
import { PageHero } from '@/components/layout/PageHero'
import { Button } from '@/components/ui/Button'
import { Highlight, SectionHeading } from '@/components/ui/SectionHeading'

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

/** About us (requirements doc, section 5.9). The text is a draft until the team sends the final copy. */
export default function AboutPage() {
  const { t } = useTranslation()

  return (
    <>
      <PageHero image={heroImage} eyebrow={t('about.eyebrow')} title={t('about.title')} subtitle={t('about.subtitle')} />

      <section className="container-site grid items-center gap-10 py-16 lg:grid-cols-2 lg:gap-16 lg:py-24">
        <div className="flex flex-col gap-6">
          <SectionHeading eyebrow={t('about.story.eyebrow')} title={<Trans i18nKey="about.story.title" components={{ hl: <Highlight /> }} />} />
          <p className="text-lg text-muted">{t('about.story.p1')}</p>
          <p className="text-lg text-muted">{t('about.story.p2')}</p>
          <div className="rounded-2xl border-s-4 border-primary bg-primary-soft/60 p-5">
            <p className="font-bold text-navy">{t('about.mission.title')}</p>
            <p className="mt-1 text-muted">{t('about.mission.text')}</p>
          </div>
        </div>
        <img src={storyImage} alt={t('about.story.imageAlt')} loading="lazy" className="aspect-[4/3] w-full rounded-[28px] object-cover" />
      </section>

      <section id="how-we-work" className="scroll-mt-24 bg-surface/60 py-16 lg:py-24">
        <div className="container-site flex flex-col gap-12">
          <SectionHeading align="center" eyebrow={t('about.how.eyebrow')} title={<Trans i18nKey="about.how.title" components={{ hl: <Highlight /> }} />} />
          <ol className="grid gap-10 md:grid-cols-3">
            {STEPS.map(({ key, icon: Icon }, i) => (
              <li key={key} className="flex flex-col items-center gap-5 text-center">
                <span className="relative flex size-40 items-center justify-center rounded-full border-2 border-dashed border-primary">
                  <span className="flex size-32 items-center justify-center rounded-full bg-white text-primary shadow-[0_0_24px_rgba(15,106,229,0.16)]">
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
            <li key={key} className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-6 shadow-[0_0_24px_rgba(15,106,229,0.08)]">
              <span className="flex size-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <Icon className="size-6" aria-hidden />
              </span>
              <h3 className="text-xl font-bold text-navy">{t(`about.values.items.${key}.title`)}</h3>
              <p className="text-muted">{t(`about.values.items.${key}.text`)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-site pb-16 lg:pb-24">
        <div className="relative isolate overflow-hidden rounded-[28px] bg-navy px-6 py-14 text-center text-white sm:px-12">
          <img src={ctaImage} alt="" loading="lazy" className="absolute inset-0 -z-10 size-full object-cover opacity-40" />
          <Sparkles className="mx-auto size-10 text-accent" aria-hidden />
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
