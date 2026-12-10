import { useTranslation } from 'react-i18next'

/** Label, control and error message, wired for screen readers. Error values are i18n keys under auth.errors. */
export function FormField({ id, label, hint, error, children }) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-navy">
        {label}
        {hint && <span className="ms-1 font-normal text-subtle">({hint})</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-sm text-danger">
          {t(`auth.errors.${error}`)}
        </p>
      )}
    </div>
  )
}
