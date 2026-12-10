import { useCallback, useId, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Building2, LoaderCircle, MapPin } from 'lucide-react'
import { useSuggestions } from '@/features/catalog/queries'
import { useLocalize } from '@/i18n/useLocalize'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { useDismiss } from '@/hooks/useDismiss'
import { cn } from '@/lib/cn'
import { Panel } from './Field'
import { fieldBoxClass } from './fieldBoxClass'

/**
 * Destination combobox. Picking a destination sets `destination` (slug); typing without
 * picking searches by text (`q`); picking a hotel opens its page directly.
 * `value`: { destination, q, label }.
 */
export function DestinationField({ id, value, onChange, tone = 'glass', placeholder, inputClassName, panelClassName, label }) {
  const { t } = useTranslation()
  const localize = useLocalize()
  const navigate = useNavigate()
  const rootRef = useRef(null)
  const listId = useId()
  const generatedId = useId()
  const inputId = id ?? generatedId
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)

  const text = value.label
  const query = useDebouncedValue(text.trim(), 200)
  const { data, isFetching } = useSuggestions(query, open)

  const options = [
    ...(data?.destinations ?? []).map((d) => ({ kind: 'destination', id: d.slug, item: d })),
    ...(data?.hotels ?? []).map((h) => ({ kind: 'hotel', id: h.id, item: h })),
  ]

  const close = useCallback(() => {
    setOpen(false)
    setActive(-1)
  }, [])
  useDismiss(rootRef, open, close)

  const choose = (option) => {
    if (option.kind === 'hotel') {
      close()
      navigate(`/hotels/${option.item.id}`)
      return
    }
    onChange({ destination: option.item.slug, q: '', label: localize(option.item.name) })
    close()
  }

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      if (!open) setOpen(true)
      const step = e.key === 'ArrowDown' ? 1 : -1
      setActive((i) => (options.length ? (i + step + options.length) % options.length : -1))
    } else if (e.key === 'Enter' && open && active >= 0 && options[active]) {
      e.preventDefault()
      choose(options[active])
    } else if (e.key === 'Escape') {
      close()
    }
  }

  return (
    <div ref={rootRef} className="relative w-full">
      {label && (
        <label htmlFor={inputId} className="sr-only">
          {label}
        </label>
      )}
      <input
        id={inputId}
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
        autoComplete="off"
        value={text}
        placeholder={placeholder ?? t('search.destinationPlaceholder')}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          onChange({ destination: '', q: e.target.value, label: e.target.value })
          setOpen(true)
          setActive(-1)
        }}
        onKeyDown={onKeyDown}
        className={cn(fieldBoxClass(tone), 'truncate bg-transparent outline-none', inputClassName)}
      />
      {open && (
        <Panel className={cn('start-0 w-full min-w-72 p-2', panelClassName)}>
          <ul id={listId} role="listbox" aria-label={t('search.suggestions')} className="max-h-80 overflow-y-auto">
            {options.map((option, i) => (
              <li
                key={`${option.kind}-${option.id}`}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => choose(option)}
                onMouseEnter={() => setActive(i)}
                className={cn('flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5', i === active && 'bg-surface')}
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                  {option.kind === 'hotel' ? <Building2 className="size-4" aria-hidden /> : <MapPin className="size-4" aria-hidden />}
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate font-semibold text-navy">{localize(option.item.name)}</span>
                  <span className="truncate text-sm text-subtle">
                    {option.kind === 'hotel'
                      ? `${localize(option.item.destination.name)}, ${localize(option.item.destination.country)}`
                      : `${localize(option.item.country)} · ${t('search.hotelCount', { count: option.item.hotelCount })}`}
                  </span>
                </span>
              </li>
            ))}
            {!options.length && (
              <li className="flex items-center gap-2 px-3 py-3 text-sm text-subtle" role="presentation">
                {isFetching ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : null}
                {isFetching ? t('search.searching') : t('search.noSuggestions')}
              </li>
            )}
          </ul>
        </Panel>
      )}
    </div>
  )
}
