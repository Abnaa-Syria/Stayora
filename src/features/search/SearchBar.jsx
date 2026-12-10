import { useId, useState } from 'react'
import { useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { CalendarDays, MapPin, UserRound } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import { Field } from './Field'
import { DestinationField } from './DestinationField'
import { DateRangeField } from './DateRangeField'
import { GuestsField } from './GuestsField'
import { DEFAULT_SEARCH, toSearchString } from './searchParams'

function Divider() {
  return <span aria-hidden className="hidden h-13 w-px shrink-0 bg-white/60 lg:block" />
}

/**
 * The hotel search from the home hero (destination, dates, occupancy).
 * Submits to /hotels with the search in the URL so results can be shared and reloaded.
 * `initial`: a parsed search (see parseSearch) plus an optional `destinationLabel`.
 */
export function SearchBar({ initial = DEFAULT_SEARCH, destinationLabel = '', className }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const ids = useId()
  const [search, setSearch] = useState({ ...DEFAULT_SEARCH, ...initial })
  const [label, setLabel] = useState(destinationLabel || initial.q || '')
  const update = (patch) => setSearch((s) => ({ ...s, ...patch }))

  const onSubmit = (e) => {
    e.preventDefault()
    navigate(`/hotels${toSearchString(search)}`)
  }

  return (
    <form
      role="search"
      onSubmit={onSubmit}
      className={cn(
        'flex flex-col gap-5 rounded-[30px] bg-white/20 p-5 backdrop-blur-md sm:p-8 lg:flex-row lg:items-center lg:gap-6',
        className,
      )}
    >
      <Field icon={MapPin} label={t('search.where')} htmlFor={`${ids}-dest`}>
        <DestinationField
          id={`${ids}-dest`}
          value={{ destination: search.destination, q: search.q, label }}
          onChange={({ destination, q, label: text }) => {
            update({ destination, q })
            setLabel(text)
          }}
        />
      </Field>
      <Divider />
      <Field icon={CalendarDays} label={t('search.dates')} htmlFor={`${ids}-dates`}>
        <DateRangeField id={`${ids}-dates`} value={search} onChange={update} panelClassName="lg:-start-16" />
      </Field>
      <Divider />
      <Field icon={UserRound} label={t('search.occupancy')} htmlFor={`${ids}-guests`}>
        <GuestsField id={`${ids}-guests`} value={search} onChange={update} />
      </Field>
      <Button type="submit" size="lg" className="shrink-0 px-10 text-2xl font-semibold lg:self-end">
        {t('search.submit')}
      </Button>
    </form>
  )
}
