import { useEffect, useId, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { X } from 'lucide-react'
import { cn } from '@/lib/cn'

/**
 * Centered dialog on the native <dialog>: showModal() traps focus, Esc closes, focus returns to the opener.
 * `footer` holds the actions.
 */
export function Modal({ open, onClose, title, description, icon, children, footer, className }) {
  const { t } = useTranslation()
  const ref = useRef(null)
  const id = useId()

  useEffect(() => {
    const dialog = ref.current
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby={`${id}-title`}
      aria-describedby={description ? `${id}-desc` : undefined}
      className={cn('m-auto w-[min(100%-2rem,480px)] rounded-2xl bg-white p-0 shadow-xl backdrop:bg-navy/50', className)}
    >
      {open && (
        <div className="flex flex-col gap-5 p-6">
          <div className="flex items-start gap-3">
            {icon}
            <div className="flex flex-1 flex-col gap-1">
              <h2 id={`${id}-title`} className="text-lg font-bold text-navy">
                {title}
              </h2>
              {description && (
                <p id={`${id}-desc`} className="text-sm text-muted">
                  {description}
                </p>
              )}
            </div>
            <button type="button" onClick={onClose} aria-label={t('common.close')} className="-m-1 rounded-full p-2 hover:bg-surface">
              <X className="size-5" aria-hidden />
            </button>
          </div>
          {children}
          {footer && <div className="flex flex-wrap justify-end gap-3">{footer}</div>}
        </div>
      )}
    </dialog>
  )
}
