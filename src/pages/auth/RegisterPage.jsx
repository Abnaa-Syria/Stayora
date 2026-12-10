import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'
import { Trans, useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/Button'
import { FormField } from '@/features/auth/FormField'
import { inputClass } from '@/features/auth/inputClass'
import { registerSchema, toE164 } from '@/features/auth/schemas'
import { safeRedirect, useSendOtp } from '@/features/auth/api'
import { useIsSignedIn } from '@/store/auth'
import { PhoneInput } from './PhoneInput'

export default function RegisterPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const signedIn = useIsSignedIn()
  const redirect = safeRedirect(params.get('redirect'))
  const sendOtp = useSendOtp()
  const form = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', countryCode: '+966', phone: '', terms: false },
  })
  const { errors } = form.formState

  if (signedIn) return <Navigate to={redirect} replace />

  const onSubmit = (values) => {
    const email = values.email.trim().toLowerCase()
    const profile = { name: values.name.trim(), email, phone: values.phone ? toE164(values.countryCode, values.phone) : null }
    sendOtp.mutate(
      { channel: 'email', value: email, intent: 'register' },
      { onSuccess: () => navigate('/verify', { state: { channel: 'email', value: email, intent: 'register', profile, redirect } }) },
    )
  }

  const exists = sendOtp.error?.data?.code === 'ACCOUNT_EXISTS'
  const loginLink = `/login${params.toString() ? `?${params}` : ''}`
  const described = (name) => (errors[name] ? `reg-${name}-error` : undefined)

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold text-navy">{t('auth.register.title')}</h1>
        <p className="text-muted">{t('auth.register.subtitle')}</p>
      </div>

      <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-5">
        <FormField id="reg-name" label={t('auth.fields.name')} error={errors.name?.message}>
          <input id="reg-name" autoComplete="name" aria-invalid={Boolean(errors.name) || undefined} aria-describedby={described('name')} className={inputClass(errors.name)} {...form.register('name')} />
        </FormField>
        <FormField id="reg-email" label={t('auth.fields.email')} error={errors.email?.message}>
          <input id="reg-email" type="email" autoComplete="email" placeholder="name@example.com" aria-invalid={Boolean(errors.email) || undefined} aria-describedby={described('email')} className={inputClass(errors.email)} {...form.register('email')} />
        </FormField>
        <FormField id="reg-phone" label={t('auth.fields.phone')} hint={t('auth.optional')} error={errors.phone?.message}>
          <PhoneInput id="reg-phone" codeProps={form.register('countryCode')} phoneProps={form.register('phone')} invalid={Boolean(errors.phone)} describedBy={described('phone')} />
        </FormField>

        <div className="flex flex-col gap-1.5">
          <label className="flex items-start gap-3 text-sm text-muted">
            <input type="checkbox" className="mt-0.5 size-[18px] accent-primary" aria-invalid={Boolean(errors.terms) || undefined} aria-describedby={described('terms')} {...form.register('terms')} />
            <span>
              <Trans
                i18nKey="auth.register.terms"
                components={{
                  terms: <Link to="/terms" target="_blank" className="font-semibold text-primary hover:underline" />,
                  privacy: <Link to="/privacy" target="_blank" className="font-semibold text-primary hover:underline" />,
                }}
              />
            </span>
          </label>
          {errors.terms && (
            <p id="reg-terms-error" className="text-sm text-danger">
              {t('auth.errors.terms')}
            </p>
          )}
        </div>

        {sendOtp.isError && (
          <p role="alert" className="rounded-xl bg-danger/10 p-3 text-sm text-danger">
            {exists ? t('auth.errors.accountExists') : t('errors.generic')}{' '}
            {exists && (
              <Link to={loginLink} className="font-semibold underline">
                {t('auth.register.signIn')}
              </Link>
            )}
          </p>
        )}

        <Button type="submit" size="lg" block loading={sendOtp.isPending}>
          {t('auth.register.submit')}
        </Button>
      </form>

      <p className="text-center text-sm text-muted">
        {t('auth.register.haveAccount')}{' '}
        <Link to={loginLink} className="font-semibold text-primary hover:underline">
          {t('auth.register.signIn')}
        </Link>
      </p>
    </div>
  )
}
