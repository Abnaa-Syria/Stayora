import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, MailCheck } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { OtpInput } from '@/features/auth/OtpInput'
import { maskContact } from '@/features/auth/schemas'
import { useSendOtp, useVerifyOtp } from '@/features/auth/api'
import { useAuth } from '@/store/auth'
import { USE_MOCKS } from '@/lib/api'
import { MOCK_OTP, OTP_LENGTH, OTP_RESEND_SECONDS } from '@/lib/config'

function useCountdown(seconds) {
  const [left, setLeft] = useState(seconds)
  useEffect(() => {
    if (left <= 0) return
    const id = setTimeout(() => setLeft((s) => s - 1), 1000)
    return () => clearTimeout(id)
  }, [left])
  return [left, () => setLeft(seconds)]
}

/** Step 2 of sign in / sign up. Expects { channel, value, intent, profile?, redirect } in the history state. */
export default function VerifyPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { state } = useLocation()
  const signIn = useAuth((s) => s.signIn)
  const [code, setCode] = useState('')
  const [left, restart] = useCountdown(OTP_RESEND_SECONDS)
  const verify = useVerifyOtp()
  const resend = useSendOtp()

  if (!state?.value) return <Navigate to="/login" replace />

  const back = state.intent === 'register' ? '/register' : '/login'
  const submit = (value = code) => {
    if (value.length !== OTP_LENGTH || verify.isPending) return
    verify.mutate(
      { channel: state.channel, value: state.value, code: value, intent: state.intent, profile: state.profile },
      {
        onSuccess: ({ user, token }) => {
          signIn(user, token)
          navigate(state.redirect ?? '/', { replace: true })
        },
        onError: () => setCode(''),
      },
    )
  }

  const onResend = () => {
    resend.mutate({ channel: state.channel, value: state.value, intent: 'otp-resend' })
    verify.reset()
    setCode('')
    restart()
  }

  const wrongCode = verify.error?.data?.code === 'INVALID_CODE'
  const mm = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`

  return (
    <div className="flex flex-col gap-7">
      <Link to={back} className="flex items-center gap-2 self-start text-sm text-muted hover:text-primary">
        <ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden />
        {t(`auth.verify.back.${state.channel}`)}
      </Link>

      <div className="flex flex-col gap-3">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
          <MailCheck className="size-7" aria-hidden />
        </span>
        <h1 className="text-3xl font-bold text-navy">{t('auth.verify.title')}</h1>
        <p className="text-muted">
          {t('auth.verify.subtitle', { count: OTP_LENGTH })}{' '}
          <bdi dir="ltr" className="font-semibold text-navy">
            {maskContact(state.channel, state.value)}
          </bdi>
        </p>
      </div>

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
        className="flex flex-col gap-5"
      >
        <OtpInput
          length={OTP_LENGTH}
          value={code}
          onChange={(v) => {
            setCode(v)
            if (verify.isError) verify.reset()
          }}
          onComplete={submit}
          invalid={verify.isError}
          disabled={verify.isPending}
          describedBy={verify.isError ? 'otp-error' : undefined}
        />
        {verify.isError && (
          <p id="otp-error" role="alert" className="text-center text-sm text-danger">
            {wrongCode ? t('auth.errors.wrongCode') : t('errors.generic')}
          </p>
        )}
        {USE_MOCKS && (
          <p className="rounded-xl bg-accent/15 p-3 text-center text-sm text-navy">{t('auth.verify.demoHint', { code: MOCK_OTP })}</p>
        )}
        <Button type="submit" size="lg" block loading={verify.isPending} disabled={code.length !== OTP_LENGTH}>
          {t('auth.verify.submit')}
        </Button>
      </form>

      <p className="text-center text-sm text-muted" aria-live="polite">
        {left > 0 ? (
          t('auth.verify.resendIn', { time: mm })
        ) : (
          <>
            {t('auth.verify.noCode')}{' '}
            <button type="button" onClick={onResend} className="font-semibold text-primary hover:underline">
              {t('auth.verify.resend')}
            </button>
          </>
        )}
      </p>
    </div>
  )
}
