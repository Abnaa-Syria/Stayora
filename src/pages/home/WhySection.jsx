import { Trans, useTranslation } from 'react-i18next'
import { Highlight, SectionHeading } from '@/components/ui/SectionHeading'
import bg from '@/assets/home/why-bg.webp'
import why1 from '@/assets/home/why-1.webp'
import why2 from '@/assets/home/why-2.webp'
import why3 from '@/assets/home/why-3.webp'
import why4 from '@/assets/home/why-4.webp'

const ITEMS = [
  { key: 'payLater', image: why1 },
  { key: 'reviews', image: why2 },
  { key: 'handpicked', image: why3 },
  { key: 'support', image: why4 },
]

export function WhySection() {
  const { t } = useTranslation()
  return (
    <section className="relative isolate py-20 lg:py-28">
      <img src={bg} alt="" aria-hidden className="absolute inset-0 -z-10 size-full object-cover opacity-80" />
      <div className="container-site flex flex-col gap-14">
        <SectionHeading
          align="center"
          eyebrow={t('home.why.eyebrow')}
          title={<Trans i18nKey="home.why.title" components={{ hl: <Highlight /> }} />}
          className="[&_h2]:max-w-4xl [&_h2]:lg:text-[44px]"
        />
        <ul className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {ITEMS.map(({ key, image }) => (
            <li key={key} data-reveal className="group flex flex-col items-center gap-5 text-center">
              <span className="flex size-[220px] items-center justify-center rounded-full border-2 border-dashed border-primary transition-transform duration-700 ease-out group-hover:rotate-12 lg:size-[242px]">
                <img src={image} alt="" loading="lazy" className="size-[196px] rounded-full object-cover transition-transform duration-700 ease-out group-hover:-rotate-12 group-hover:scale-105 lg:size-[216px]" />
              </span>
              <span className="flex flex-col gap-2">
                <span className="text-2xl leading-snug font-bold text-primary">{t(`home.why.items.${key}.title`)}</span>
                <span className="text-base text-muted">{t(`home.why.items.${key}.text`)}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
