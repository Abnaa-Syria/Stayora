import { Trans, useTranslation } from 'react-i18next'
import { Highlight, SectionHeading } from '@/components/ui/SectionHeading'
import { DestinationMosaic } from '@/features/catalog/DestinationMosaic'
import { useDestinations } from '@/features/catalog/queries'
import { QueryError } from '@/components/ui/QueryError'

export function TrendingSection() {
  const { t } = useTranslation()
  const { data, isPending, isError, refetch } = useDestinations()
  return (
    <section className="container-site flex flex-col gap-10 py-20">
      <SectionHeading
        eyebrow={t('trending.eyebrow')}
        title={<Trans i18nKey="trending.title" components={{ hl: <Highlight /> }} />}
        description={t('trending.description')}
        className="[&_p]:lg:max-w-md"
      />
      {isError ? <QueryError onRetry={refetch} /> : <DestinationMosaic destinations={data ?? []} loading={isPending} />}
    </section>
  )
}
