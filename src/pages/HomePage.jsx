import { Trans, useTranslation } from 'react-i18next'
import { Highlight } from '@/components/ui/SectionHeading'
import { HeroSection } from './home/HeroSection'
import { WhySection } from './home/WhySection'
import { TrendingSection } from './home/TrendingSection'
import { PlannerSection } from './home/PlannerSection'
import { HotelsCarouselSection } from './home/HotelsCarouselSection'
import { DealsBanner } from './home/DealsBanner'
import { TestimonialsSection } from './home/TestimonialsSection'

export default function HomePage() {
  const { t } = useTranslation()
  return (
    <>
      <HeroSection />
      <WhySection />
      <TrendingSection />
      <PlannerSection />
      <HotelsCarouselSection
        eyebrow={t('home.deals.eyebrow')}
        title={<Trans i18nKey="home.deals.title" components={{ hl: <Highlight /> }} />}
        description={t('home.deals.description')}
        query={{ tag: 'deals' }}
      />
      <DealsBanner />
      <HotelsCarouselSection
        eyebrow={t('home.recommended.eyebrow')}
        title={<Trans i18nKey="home.recommended.title" components={{ hl: <Highlight /> }} />}
        description={t('home.recommended.description')}
        query={{ tag: 'recommended' }}
      />
      <TestimonialsSection />
    </>
  )
}
