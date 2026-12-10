import { useEffect, useId, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { Plane, X } from 'lucide-react'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { FormField } from '@/features/auth/FormField'
import { inputClass } from '@/features/auth/inputClass'
import { formatDate } from '@/lib/format'

const flightSchema = z.object({
  flightNumber: z
    .string()
    .trim()
    .min(1, 'required')
    .regex(/^[A-Z0-9]{2}\s?\d{1,4}[A-Z]?$/i, 'flightNumber'),
  arrivalTime: z.string().min(1, 'required'),
})

/** Airport pick-up needs the flight number and arrival time (requirements doc, section 4.6). */
export function FlightDialog({ open, title, arrivalDate, initial, onSave, onClose }) {
  const { t, i18n } = useTranslation()
  const ref = useRef(null)
  const id = useId()
  const { register, handleSubmit, reset, formState } = useForm({
    resolver: zodResolver(flightSchema),
    defaultValues: { flightNumber: '', arrivalTime: '' },
  })
  const { errors } = formState

  useEffect(() => {
    const dialog = ref.current
    if (open && !dialog.open) {
      reset(initial ?? { flightNumber: '', arrivalTime: '' })
      dialog.showModal()
    }
    if (!open && dialog.open) dialog.close()
  }, [open, initial, reset])

  const save = handleSubmit((values) => onSave({ flightNumber: values.flightNumber.toUpperCase().replace(/\s+/g, ' '), arrivalTime: values.arrivalTime }))

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby={`${id}-title`}
      className="m-auto w-[min(100%-2rem,440px)] rounded-2xl bg-white p-0 shadow-xl backdrop:bg-navy/50"
    >
      <form onSubmit={save} noValidate className="flex flex-col gap-5 p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <Plane className="size-5" aria-hidden />
            </span>
            <div>
              <h2 id={`${id}-title`} className="text-lg font-bold text-navy">
                {t('bookingFlow.flight.title')}
              </h2>
              <p className="text-sm text-muted">{title}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label={t('common.close')} className="rounded-full p-2 hover:bg-surface">
            <X className="size-5" aria-hidden />
          </button>
        </div>

        <FormField id={`${id}-flight`} label={t('bookingFlow.flight.number')} error={errors.flightNumber?.message}>
          <input
            id={`${id}-flight`}
            dir="ltr"
            autoComplete="off"
            placeholder="MS 985"
            aria-invalid={Boolean(errors.flightNumber) || undefined}
            aria-describedby={errors.flightNumber ? `${id}-flight-error` : undefined}
            className={`${inputClass(Boolean(errors.flightNumber))} uppercase placeholder:normal-case rtl:text-right`}
            {...register('flightNumber')}
          />
        </FormField>

        <FormField
          id={`${id}-time`}
          label={t('bookingFlow.flight.arrival', { date: formatDate(arrivalDate, i18n.language) })}
          error={errors.arrivalTime?.message}
        >
          <input
            id={`${id}-time`}
            type="time"
            aria-invalid={Boolean(errors.arrivalTime) || undefined}
            aria-describedby={errors.arrivalTime ? `${id}-time-error` : undefined}
            className={inputClass(Boolean(errors.arrivalTime))}
            {...register('arrivalTime')}
          />
        </FormField>

        <p className="text-sm text-muted">{t('bookingFlow.flight.note')}</p>

        <div className="flex justify-end gap-3">
          <Button variant="ghost" onClick={onClose}>
            {t('bookingFlow.flight.cancel')}
          </Button>
          <Button type="submit">{t('bookingFlow.flight.save')}</Button>
        </div>
      </form>
    </dialog>
  )
}
