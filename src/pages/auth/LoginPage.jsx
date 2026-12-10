import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Mail, Smartphone } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { FormField } from '@/features/auth/FormField'
import { inputClass } from '@/features/auth/inputClass'
import { loginEmailSchema, loginPhoneSchema, toE164 } from '@/features/auth/schemas'
import { safeRedirect, useSendOtp } from '@/features/auth/api'
import { useIsSignedIn } from '@/store/auth'
import { cn } from '@/lib/cn'
import { PhoneInput } from './PhoneInput'
import { SocialButtons } from './SocialButtons'

function ChannelTabs({ channel, onChange }) {
  const { t } = useTranslation()
  const tab = (key, Icon) => (
    <button
      type="button"
      role="tab"
      aria-selected={channel === key}
      onClick={() => onChange(key)}
      className={cn(
        'flex h-11 flex-1 items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-colors',
        channel === key ? 'bg-white text-primary shadow-card' : 'text-muted hover:text-navy',
      )}
    >
      <Icon className="size-4" aria-hidden />
      {t(`auth.channels.${key}`)}
    </button>
  )
  return (
    <div role="tablist" aria-label={t('auth.channelLabel')} className="flex gap-1 rounded-xl bg-surface p-1">
      {tab('email', Mail)}
      {tab('phone', Smartphone)}
    </div>
  )
}

export default function LoginPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const signedIn = useIsSignedIn()
  const redirect = safeRedirect(params.get('redirect'))
  const [channel, setChannel] = useState('email')
  const sendOtp = useSendOtp()

  const form = useForm({
    // The schema follows the selected tab (passed in through the form context).
    resolver: (values, context, options) =>
      zodResolver(context.channel === 'email' ? loginEmailSchema : loginPhoneSchema)(values, context, options),
    context: { channel },
    defaultValues: { email: '', countryCode: '+966', phone: '' },
  })
  const { errors } = form.formState

  if (signedIn) return <Navigate to={redirect} replace />

  const onSubmit = (values) => {
    const value = channel === 'email' ? values.email.trim().toLowerCase() : toE164(values.countryCode, values.phone)
    sendOtp.mutate(
      { channel, value, intent: 'login' },
      { onSuccess: () => navigate('/verify', { state: { channel, value, intent: 'login', redirect } }) },
    )
  }

  const noAccount = sendOtp.error?.data?.code === 'NO_ACCOUNT'
  const registerLink = `/register${params.toString() ? `?${params}` : ''}`

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold text-navy">{t('auth.login.title')}</h1>
        <p className="text-muted">{t('auth.login.subtitle')}</p>
      </div>

      <ChannelTabs
        channel={channel}
        onChange={(c) => {
          setChannel(c)
          form.clearErrors()
          sendOtp.reset()
        }}
      />

      <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-5">
        {channel === 'email' ? (
          <FormField id="login-email" label={t('auth.fields.email')} error={errors.email?.message}>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="name@example.com"
              aria-invalid={Boolean(errors.email) || undefined}
              aria-describedby={errors.email ? 'login-email-error' : undefined}
              className={inputClass(errors.email)}
              {...form.register('email')}
            />
          </FormField>
        ) : (
          <FormField id="login-phone" label={t('auth.fields.phone')} error={errors.phone?.message}>
            <PhoneInput
              id="login-phone"
              codeProps={form.register('countryCode')}
              phoneProps={form.register('phone')}
              invalid={Boolean(errors.phone)}
              describedBy={errors.phone ? 'login-phone-error' : undefined}
            />
          </FormField>
        )}

        {sendOtp.isError && (
          <p role="alert" className="rounded-xl bg-danger/10 p-3 text-sm text-danger">
            {noAccount ? t(`auth.errors.noAccount.${channel}`) : t('errors.generic')}{' '}
            {noAccount && (
              <Link to={registerLink} className="font-semibold underline">
                {t('auth.login.createAccount')}
              </Link>
            )}
          </p>
        )}

        <Button type="submit" size="lg" block loading={sendOtp.isPending}>
          {t('auth.login.submit')}
        </Button>
      </form>

      <SocialButtons />

      <p className="text-center text-sm text-muted">
        {t('auth.login.noAccount')}{' '}
        <Link to={registerLink} className="font-semibold text-primary hover:underline">
          {t('auth.login.createAccount')}
        </Link>
      </p>
    </div>
  )
}
