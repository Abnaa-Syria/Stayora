import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Chip } from '@/components/ui/Chip'
import { Highlight, SectionHeading } from '@/components/ui/SectionHeading'
import { Skeleton } from '@/components/ui/Skeleton'
import { QueryError } from '@/components/ui/QueryError'
import { DestinationCard } from '@/features/catalog/DestinationTile'
import { useDestinations } from '@/features/catalog/queries'

const VIBES = ['beach', 'hiking', 'history', 'photography', 'snorkeling']

export function PlannerSection() {
  const { t } = useTranslation()
  const [vibe, setVibe] = useState(VIBES[0])
  const { data, isPending, isError, refetch } = useDestinations()
  const list = (data ?? []).filter((d) => d.vibes.includes(vibe)).slice(0, 4)

  return (
    <section className="container-site flex flex-col gap-8 py-20">
      <SectionHeading
        eyebrow={t('home.planner.eyebrow')}
        title={<Trans i18nKey="home.planner.title" components={{ hl: <Highlight /> }} />}
        description={t('home.planner.description')}
      />
      <div role="group" aria-label={t('home.planner.vibes')} className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {VIBES.map((v) => (
          <Chip key={v} selected={v === vibe} onClick={() => setVibe(v)}>
            {t(`vibes.${v}`)}
          </Chip>
        ))}
      </div>
      {isError ? (
        <QueryError onRetry={refetch} />
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4" aria-live="polite">
          {isPending
            ? Array.from({ length: 4 }, (_, i) => (
                <li key={i}>
                  <Skeleton className="h-[340px] rounded-[20px]" />
                </li>
              ))
            : list.map((d) => (
                <li key={d.slug}>
                  <DestinationCard destination={d} subtitle={t('search.hotelCount', { count: d.hotelCount })} />
                </li>
              ))}
        </ul>
      )}
    </section>
  )
}
