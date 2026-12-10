import { useTranslation } from 'react-i18next'
import { CircleAlert, CircleCheck, X } from 'lucide-react'
import { useToasts } from '@/store/toast'
import { cn } from '@/lib/cn'

const ICONS = { success: CircleCheck, danger: CircleAlert }

/** Renders the toast queue. One polite live region, so screen readers hear each message. */
export function Toaster() {
  const { t } = useTranslation()
  const toasts = useToasts((s) => s.toasts)
  const dismiss = useToasts((s) => s.dismiss)

  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4 max-lg:bottom-24 print:hidden">
      {toasts.map((item) => {
        const Icon = ICONS[item.tone]
        return (
          <div key={item.id} className="pointer-events-auto flex w-full max-w-md animate-toast-in items-center gap-3 rounded-xl bg-navy px-4 py-3 text-sm text-white shadow-xl">
            {Icon && <Icon className={cn('size-5 shrink-0', item.tone === 'success' ? 'text-[#4ade80]' : 'text-[#f87171]')} aria-hidden />}
            <span className="flex-1">{item.message}</span>
            {item.action && (
              <button
                type="button"
                onClick={() => {
                  item.action.onClick()
                  dismiss(item.id)
                }}
                className="rounded-lg px-2 py-1 font-bold text-accent hover:bg-white/10"
              >
                {item.action.label}
              </button>
            )}
            <button type="button" onClick={() => dismiss(item.id)} aria-label={t('common.close')} className="rounded-full p-1 hover:bg-white/10">
              <X className="size-4" aria-hidden />
            </button>
          </div>
        )
      })}
    </div>
  )
}
