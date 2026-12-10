import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { ChevronDown, CircleCheck, Clock, Mail, MapPin, Phone, Send } from 'lucide-react'
import { z } from 'zod'
import { PageHeader } from '@/components/layout/PageHero'
import { Button } from '@/components/ui/Button'
import { FormField } from '@/features/auth/FormField'
import { inputClass } from '@/features/auth/inputClass'
import { api } from '@/lib/api'
import { CONTACT } from '@/lib/config'
import { cn } from '@/lib/cn'
import { useAuth } from '@/store/auth'

const TOPICS = ['existing', 'payment', 'refund', 'other']
const FAQ = ['book', 'payment', 'memberPrice', 'cancel', 'refund', 'change', 'payAtProperty', 'account']
const MESSAGE_MIN = 20

const contactSchema = z.object({
  name: z.string().trim().min(2, 'nameShort').max(60, 'nameLong'),
  email: z.string().trim().min(1, 'required').email('email'),
  bookingId: z
    .string()
    .trim()
    .refine((v) => v === '' || /^STY-[A-Z0-9]{6}$/i.test(v), 'bookingId'),
  topic: z.enum(TOPICS, { error: 'topic' }),
  message: z.string().trim().min(MESSAGE_MIN, 'messageShort').max(2000, 'messageLong'),
})

function ContactForm() {
  const { t } = useTranslation()
  const [params] = useSearchParams()
  const user = useAuth((s) => s.user)
  const send = useMutation({ mutationFn: (body) => api('/contact', { method: 'POST', body }) })
  const [sent, setSent] = useState(null)
  const topic = params.get('topic')
  const { register, handleSubmit, control, formState } = useForm({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: user?.name ?? '',
      email: user?.email ?? '',
      bookingId: params.get('booking') ?? '',
      topic: TOPICS.includes(topic) ? topic : '',
      message: '',
    },
  })
  const { errors } = formState
  const length = useWatch({ control, name: 'message' }).trim().length
  const describedBy = (name) => (errors[name] ? `${name}-error` : undefined)

  const submit = handleSubmit((values) =>
    send.mutate({ ...values, bookingId: values.bookingId.toUpperCase() || null }, { onSuccess: ({ ticket }) => setSent({ ticket, email: values.email }) }),
  )

  if (sent) {
    return (
      <div role="status" className="flex flex-col items-center gap-4 rounded-2xl border border-line bg-white p-8 text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-success text-white">
          <CircleCheck className="size-9" aria-hidden />
        </span>
        <h2 className="text-2xl font-bold text-navy">{t('contact.sent.title')}</h2>
        <p className="max-w-md text-muted">{t('contact.sent.text', { email: sent.email })}</p>
        <p className="text-sm text-muted">
          {t('contact.sent.ticket')}{' '}
          <bdi dir="ltr" className="font-bold text-navy">
            {sent.ticket}
          </bdi>
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={submit} noValidate data-reveal className="flex flex-col gap-5 rounded-2xl border border-line bg-white p-5 sm:p-8">
      <h2 className="text-2xl font-bold text-navy">{t('contact.form.title')}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="name" label={t('auth.fields.name')} error={errors.name?.message}>
          <input id="name" autoComplete="name" aria-invalid={Boolean(errors.name) || undefined} aria-describedby={describedBy('name')} className={inputClass(Boolean(errors.name))} {...register('name')} />
        </FormField>
        <FormField id="email" label={t('auth.fields.email')} error={errors.email?.message}>
          <input id="email" type="email" dir="ltr" autoComplete="email" aria-invalid={Boolean(errors.email) || undefined} aria-describedby={describedBy('email')} className={cn(inputClass(Boolean(errors.email)), 'rtl:text-right')} {...register('email')} />
        </FormField>
        <FormField id="bookingId" label={t('contact.form.bookingId')} hint={t('auth.optional')} error={errors.bookingId?.message}>
          <input id="bookingId" dir="ltr" placeholder="STY-XXXXXX" aria-invalid={Boolean(errors.bookingId) || undefined} aria-describedby={describedBy('bookingId')} className={cn(inputClass(Boolean(errors.bookingId)), 'uppercase placeholder:normal-case rtl:text-right')} {...register('bookingId')} />
        </FormField>
        <FormField id="topic" label={t('contact.form.topic')} error={errors.topic?.message}>
          <select id="topic" aria-invalid={Boolean(errors.topic) || undefined} aria-describedby={describedBy('topic')} className={cn(inputClass(Boolean(errors.topic)), 'px-3')} {...register('topic')}>
            <option value="">{t('contact.form.chooseTopic')}</option>
            {TOPICS.map((key) => (
              <option key={key} value={key}>
                {t(`contact.topics.${key}`)}
              </option>
            ))}
          </select>
        </FormField>
      </div>
      <FormField id="message" label={t('contact.form.message')} error={errors.message?.message}>
        <textarea
          id="message"
          rows={6}
          placeholder={t('contact.form.messagePlaceholder')}
          aria-invalid={Boolean(errors.message) || undefined}
          aria-describedby={['message-count', describedBy('message')].filter(Boolean).join(' ')}
          className={cn(inputClass(Boolean(errors.message)), 'h-auto resize-y py-3')}
          {...register('message')}
        />
      </FormField>
      <p id="message-count" className={cn('-mt-3 text-sm', length < MESSAGE_MIN ? 'text-subtle' : 'text-success')}>
        {length < MESSAGE_MIN ? t('contact.form.minChars', { count: MESSAGE_MIN - length }) : t('contact.form.enough')}
      </p>
      {send.isError && (
        <p role="alert" className="text-sm text-danger">
          {t('errors.generic')}
        </p>
      )}
      <Button type="submit" loading={send.isPending} className="self-start">
        <Send className="size-5 rtl:-scale-x-100" aria-hidden />
        {t('contact.form.send')}
      </Button>
    </form>
  )
}

function ContactCards() {
  const { t, i18n } = useTranslation()
  const items = [
    { key: 'email', icon: Mail, value: <a href={`mailto:${CONTACT.email}`} className="text-primary hover:underline">{CONTACT.email}</a> },
    CONTACT.phone && { key: 'phone', icon: Phone, value: <a href={`tel:${CONTACT.phone}`} dir="ltr">{CONTACT.phone}</a> },
    CONTACT.address && { key: 'address', icon: MapPin, value: CONTACT.address[i18n.language] ?? CONTACT.address.en },
    { key: 'hours', icon: Clock, value: CONTACT.hours[i18n.language] ?? CONTACT.hours.en },
  ].filter(Boolean)
  return (
    <ul className="flex flex-col gap-4">
      {items.map(({ key, icon: Icon, value }) => (
        <li key={key} data-reveal className="group flex gap-4 rounded-2xl border border-line bg-white p-5 transition-[border-color,box-shadow] duration-300 hover:border-primary/30 hover:shadow-[0_12px_30px_rgba(15,106,229,0.12)]">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-white">
            <Icon className="size-6" aria-hidden />
          </span>
          <div className="flex min-w-0 flex-col gap-1">
            <span className="text-sm text-subtle">{t(`contact.cards.${key}`)}</span>
            <span className="font-semibold break-words text-navy">{value}</span>
          </div>
        </li>
      ))}
    </ul>
  )
}

/** Contact form, contact details and FAQ (requirements doc, section 5.10). /contact#faq opens on the FAQ. */
export default function ContactPage() {
  const { t } = useTranslation()
  return (
    <>
      <PageHeader title={t('contact.title')} subtitle={t('contact.subtitle')} />
      <section className="container-site grid items-start gap-8 py-12 lg:grid-cols-[1fr_380px] lg:py-16">
        <ContactForm />
        <ContactCards />
      </section>

      <section id="faq" aria-labelledby="faq-title" className="scroll-mt-24 bg-surface/60 py-16">
        <div className="container-site mx-auto flex max-w-3xl flex-col gap-8">
          <div className="text-center">
            <h2 id="faq-title" className="text-3xl font-bold text-navy">
              {t('contact.faq.title')}
            </h2>
            <p className="mt-2 text-muted">{t('contact.faq.subtitle')}</p>
          </div>
          <div className="flex flex-col gap-3">
            {FAQ.map((key) => (
              <details key={key} data-reveal className="group rounded-2xl border border-line bg-white transition-shadow duration-300 open:shadow-[0_0_24px_rgba(15,106,229,0.12)] hover:border-primary/30">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-semibold text-navy [&::-webkit-details-marker]:hidden">
                  {t(`contact.faq.items.${key}.q`)}
                  <ChevronDown className="size-5 shrink-0 text-primary transition-transform group-open:rotate-180" aria-hidden />
                </summary>
                <p className="animate-fade-in px-5 pb-5 text-muted">{t(`contact.faq.items.${key}.a`)}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
