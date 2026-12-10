import { useRef, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Camera, LogOut, ShieldCheck, Trash2, TriangleAlert } from 'lucide-react'
import avatarPlaceholder from '@/assets/brand/avatar-placeholder.png'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { avatarFromFile } from '@/features/account/avatar'
import { changedContact, NATIONALITIES, profileDefaults, profileSchema, toAccountPatch } from '@/features/account/profile'
import { FormField } from '@/features/auth/FormField'
import { inputClass } from '@/features/auth/inputClass'
import { OtpInput } from '@/features/auth/OtpInput'
import { maskContact } from '@/features/auth/schemas'
import { useSendOtp } from '@/features/auth/api'
import { useSignOut } from '@/features/account/useSignOut'
import { api, USE_MOCKS } from '@/lib/api'
import { CURRENCIES, LANGUAGES, MOCK_OTP, OTP_LENGTH } from '@/lib/config'
import { cn } from '@/lib/cn'
import { PhoneInput } from '@/pages/auth/PhoneInput'
import { useAuth } from '@/store/auth'
import { useFavorites } from '@/store/favorites'
import { usePreferences } from '@/store/preferences'
import { toast } from '@/store/toast'
import { PageTitle } from './BookingCard'

function Section({ id, title, children }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-5 rounded-2xl border border-line bg-white p-5 sm:p-6">
      <h2 id={id} className="text-xl font-bold text-navy">
        {title}
      </h2>
      {children}
    </section>
  )
}

const selectClass = (invalid) => cn(inputClass(invalid), 'px-3')

/** Code check before saving a new email or phone. */
function VerifyContactDialog({ pending, onVerify, onClose, saving, wrongCode }) {
  const { t } = useTranslation()
  const [code, setCode] = useState('')
  return (
    <Modal
      open={Boolean(pending)}
      onClose={onClose}
      title={t('profile.verify.title')}
      description={pending ? t('profile.verify.text', { contact: maskContact(pending.channel, pending.value) }) : ''}
      icon={
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
          <ShieldCheck className="size-5" aria-hidden />
        </span>
      }
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            {t('profile.cancel')}
          </Button>
          <Button onClick={() => onVerify(code)} loading={saving} disabled={code.length !== OTP_LENGTH}>
            {t('profile.verify.submit')}
          </Button>
        </>
      }
    >
      <OtpInput
        length={OTP_LENGTH}
        value={code}
        onChange={setCode}
        onComplete={onVerify}
        invalid={wrongCode}
        describedBy={wrongCode ? 'profile-otp-error' : undefined}
      />
      {wrongCode && (
        <p id="profile-otp-error" className="text-sm text-danger">
          {t('auth.errors.wrongCode')}
        </p>
      )}
      {USE_MOCKS && <p className="rounded-xl bg-[#fff8e6] px-4 py-3 text-center text-sm text-navy">{t('auth.verify.demoHint', { code: MOCK_OTP })}</p>}
    </Modal>
  )
}

/** Personal details, preferences and account actions (requirements doc, section 5.7). */
export default function ProfilePage() {
  const { t } = useTranslation()
  const user = useAuth((s) => s.user)
  const updateUser = useAuth((s) => s.updateUser)
  const signOut = useSignOut()
  const preferences = usePreferences()
  const fileRef = useRef(null)
  const [avatarError, setAvatarError] = useState(null)
  const [pending, setPending] = useState(null) // { channel, value, patch, values } waiting for a code
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [attempt, setAttempt] = useState(0) // remounts the code dialog, clearing the boxes after a wrong code
  const sendOtp = useSendOtp()

  const { register, handleSubmit, control, setValue, setError, reset, formState } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: profileDefaults(user, preferences),
  })
  const { errors, isDirty } = formState
  const avatar = useWatch({ control, name: 'avatar' })

  const save = useMutation({ mutationFn: (body) => api('/me', { method: 'PATCH', body }) })
  const remove = useMutation({ mutationFn: () => api('/me', { method: 'DELETE' }) })

  const finish = (saved, values) => {
    updateUser(saved)
    preferences.setLang(values.lang)
    preferences.setCurrency(values.currency)
    reset(values)
    setPending(null)
    toast({ message: t('profile.saved'), tone: 'success' })
  }

  const onError = (error) => {
    if (error?.data?.code === 'INVALID_CODE') setAttempt((n) => n + 1)
    if (error?.data?.code === 'ACCOUNT_EXISTS') {
      setPending(null)
      setError(pending?.channel === 'phone' ? 'phone' : 'email', { message: 'contactTaken' })
    }
  }

  const submit = handleSubmit((values) => {
    const patch = toAccountPatch(values)
    const channel = changedContact(user, patch)
    if (!channel) {
      save.mutate(patch, { onSuccess: (saved) => finish(saved, values), onError })
      return
    }
    // A new email or phone must be confirmed with a code sent to it.
    const value = patch[channel]
    sendOtp.mutate(
      { channel, value, intent: 'update' },
      {
        onSuccess: () => {
          save.reset()
          setPending({ channel, value, patch, values })
        },
        onError: (error) => error?.data?.code === 'ACCOUNT_EXISTS' && setError(channel, { message: 'contactTaken' }),
      },
    )
  })

  const verify = (code) => {
    if (save.isPending) return
    save.mutate({ ...pending.patch, code }, { onSuccess: (saved) => finish(saved, pending.values), onError })
  }

  const pickAvatar = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      setValue('avatar', await avatarFromFile(file), { shouldDirty: true })
      setAvatarError(null)
    } catch (error) {
      setAvatarError(error.message)
    }
  }

  const deleteAccount = () =>
    remove.mutate(undefined, {
      onSuccess: () =>
        signOut(() => {
          useFavorites.setState({ ids: [] })
          toast({ message: t('profile.delete.done') })
        }),
    })

  const describedBy = (name) => (errors[name] ? `${name}-error` : undefined)
  const fieldError = (name) => (errors[name]?.message === 'contactTaken' ? 'accountExists' : errors[name]?.message)

  return (
    <>
      <PageTitle subtitle={t('profile.subtitle')}>{t('account.profile')}</PageTitle>
      <form onSubmit={submit} noValidate className="flex flex-col gap-6">
        <Section id="personal-title" title={t('profile.personal')}>
          <div className="flex flex-wrap items-center gap-5">
            <img src={avatar || avatarPlaceholder} alt={t('profile.photo')} className="size-24 rounded-full border-2 border-primary object-cover" />
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={() => fileRef.current.click()}>
                  <Camera className="size-4" aria-hidden />
                  {avatar ? t('profile.changePhoto') : t('profile.uploadPhoto')}
                </Button>
                {avatar && (
                  <Button variant="ghost" size="sm" onClick={() => setValue('avatar', null, { shouldDirty: true })}>
                    {t('profile.removePhoto')}
                  </Button>
                )}
              </div>
              <p className={cn('text-sm', avatarError ? 'text-danger' : 'text-subtle')} role={avatarError ? 'alert' : undefined}>
                {avatarError ? t(`profile.photoErrors.${avatarError}`) : t('profile.photoHint')}
              </p>
              <input ref={fileRef} type="file" accept="image/*" onChange={pickAvatar} className="sr-only" tabIndex={-1} aria-hidden />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="name" label={t('auth.fields.name')} error={errors.name?.message}>
              <input id="name" autoComplete="name" aria-invalid={Boolean(errors.name) || undefined} aria-describedby={describedBy('name')} className={inputClass(Boolean(errors.name))} {...register('name')} />
            </FormField>
            <FormField id="email" label={t('auth.fields.email')} error={fieldError('email')}>
              <input id="email" type="email" dir="ltr" autoComplete="email" aria-invalid={Boolean(errors.email) || undefined} aria-describedby={describedBy('email')} className={cn(inputClass(Boolean(errors.email)), 'rtl:text-right')} {...register('email')} />
            </FormField>
            <FormField id="phone" label={t('auth.fields.phone')} hint={t('auth.optional')} error={fieldError('phone')}>
              <PhoneInput id="phone" codeProps={register('countryCode')} phoneProps={register('phone')} invalid={Boolean(errors.phone)} describedBy={describedBy('phone')} />
            </FormField>
            <FormField id="nationality" label={t('profile.nationality')} hint={t('auth.optional')}>
              <select id="nationality" className={selectClass(false)} {...register('nationality')}>
                <option value="">{t('profile.choose')}</option>
                {NATIONALITIES.map((n) => (
                  <option key={n} value={n}>
                    {t(`profile.nationalities.${n}`)}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField id="birthDate" label={t('profile.birthDate')} hint={t('auth.optional')} error={errors.birthDate?.message}>
              <input id="birthDate" type="date" autoComplete="bday" aria-invalid={Boolean(errors.birthDate) || undefined} aria-describedby={describedBy('birthDate')} className={inputClass(Boolean(errors.birthDate))} {...register('birthDate')} />
            </FormField>
          </div>
          <p className="text-sm text-muted">{t('profile.verifyNote')}</p>
        </Section>

        <Section id="prefs-title" title={t('profile.preferences')}>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="lang" label={t('nav.language')}>
              <select id="lang" className={selectClass(false)} {...register('lang')}>
                {LANGUAGES.map((l) => (
                  <option key={l} value={l}>
                    {t(`languages.${l}`)}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField id="currency" label={t('nav.currency')}>
              <select id="currency" className={selectClass(false)} {...register('currency')}>
                {Object.keys(CURRENCIES).map((c) => (
                  <option key={c} value={c}>
                    {c} · {t(`currencies.${c}`)}
                  </option>
                ))}
              </select>
            </FormField>
          </div>
          <label className="flex cursor-pointer items-start gap-3 text-sm text-navy">
            <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-primary" {...register('newsletter')} />
            <span>
              <span className="font-semibold">{t('profile.newsletter')}</span>
              <span className="block text-muted">{t('profile.newsletterHint')}</span>
            </span>
          </label>
        </Section>

        {save.isError && !pending && save.error?.data?.code !== 'ACCOUNT_EXISTS' && (
          <p role="alert" className="text-sm text-danger">
            {t('errors.generic')}
          </p>
        )}

        <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center justify-end gap-3 border-t border-line bg-white/95 px-4 py-3 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0">
          {isDirty && (
            <Button variant="ghost" onClick={() => reset()}>
              {t('profile.discard')}
            </Button>
          )}
          <Button type="submit" disabled={!isDirty} loading={(save.isPending && !pending) || sendOtp.isPending}>
            {t('profile.save')}
          </Button>
        </div>
      </form>

      <Section id="account-title" title={t('profile.account')}>
        <div className="flex flex-wrap gap-3">
          <Button
            variant="outline"
            onClick={() => signOut()}
          >
            <LogOut className="size-4 rtl:-scale-x-100" aria-hidden />
            {t('account.signOut')}
          </Button>
          <Button variant="ghost" className="text-danger! hover:bg-danger/5!" onClick={() => setDeleteOpen(true)}>
            <Trash2 className="size-4" aria-hidden />
            {t('profile.delete.button')}
          </Button>
        </div>
      </Section>

      <VerifyContactDialog
        key={`${pending?.value ?? 'none'}-${attempt}`}
        pending={pending}
        saving={save.isPending}
        wrongCode={save.error?.data?.code === 'INVALID_CODE'}
        onVerify={verify}
        onClose={() => setPending(null)}
      />

      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title={t('profile.delete.title')}
        description={t('profile.delete.text')}
        icon={
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-danger/10 text-danger">
            <TriangleAlert className="size-5" aria-hidden />
          </span>
        }
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteOpen(false)}>
              {t('profile.cancel')}
            </Button>
            <Button onClick={deleteAccount} loading={remove.isPending} className="bg-danger! hover:bg-danger/90!">
              {t('profile.delete.confirm')}
            </Button>
          </>
        }
      >
        {remove.isError && (
          <p role="alert" className="text-sm text-danger">
            {t('errors.generic')}
          </p>
        )}
      </Modal>
    </>
  )
}
