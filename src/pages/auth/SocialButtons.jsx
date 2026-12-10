import { useState } from 'react'
import { useTranslation } from 'react-i18next'

const PROVIDERS = [
  {
    key: 'google',
    icon: (
      <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
        <path fill="#4285F4" d="M22.6 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-7.9Z" />
        <path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0 0 12 23Z" />
        <path fill="#FBBC05" d="M5.8 14.2a6.6 6.6 0 0 1 0-4.3V7.1H2.1a11 11 0 0 0 0 9.9l3.7-2.8Z" />
        <path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7.1l3.7 2.8C6.7 7.3 9.1 5.4 12 5.4Z" />
      </svg>
    ),
  },
  {
    key: 'apple',
    icon: (
      <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
        <path fill="currentColor" d="M16.4 12.6c0-2.5 2-3.7 2.1-3.8a4.6 4.6 0 0 0-3.6-2c-1.5-.2-3 .9-3.8.9-.8 0-2-.9-3.3-.8A4.9 4.9 0 0 0 3.7 9.4c-1.8 3.1-.5 7.6 1.3 10.1.8 1.2 1.8 2.6 3.1 2.5 1.2 0 1.7-.8 3.2-.8s1.9.8 3.2.8c1.3 0 2.2-1.2 3-2.4a10 10 0 0 0 1.4-2.8 4.3 4.3 0 0 1-2.5-4.2ZM14 5.2a4.4 4.4 0 0 0 1-3.2 4.5 4.5 0 0 0-2.9 1.5 4.2 4.2 0 0 0-1 3.1c1.1 0 2.2-.6 2.9-1.4Z" />
      </svg>
    ),
  },
  {
    key: 'facebook',
    icon: (
      <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
        <path fill="#1877F2" d="M24 12a12 12 0 1 0-13.9 11.9v-8.4h-3V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12Z" />
      </svg>
    ),
  },
]

/** Social sign-in buttons from the design. They need the backend's OAuth setup, so for now they explain that. */
export function SocialButtons() {
  const { t } = useTranslation()
  const [notice, setNotice] = useState(false)
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3 text-sm text-subtle">
        <span className="h-px flex-1 bg-line" />
        {t('auth.or')}
        <span className="h-px flex-1 bg-line" />
      </div>
      <div className="grid grid-cols-3 gap-3">
        {PROVIDERS.map((p) => (
          <button
            key={p.key}
            type="button"
            onClick={() => setNotice(true)}
            aria-label={t('auth.continueWith', { provider: t(`auth.providers.${p.key}`) })}
            className="flex h-12 items-center justify-center gap-2 rounded-xl border border-line-strong text-sm font-semibold text-navy hover:border-primary"
          >
            {p.icon}
            <span className="hidden sm:inline">{t(`auth.providers.${p.key}`)}</span>
          </button>
        ))}
      </div>
      {notice && (
        <p role="status" className="rounded-xl bg-surface p-3 text-center text-sm text-muted">
          {t('auth.socialSoon')}
        </p>
      )}
    </div>
  )
}
