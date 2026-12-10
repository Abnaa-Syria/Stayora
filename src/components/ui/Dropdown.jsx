import { useEffect, useId, useRef, useState } from 'react'
import { cn } from '@/lib/cn'

/**
 * Small menu: a trigger button and a list of items.
 * Closes on outside click, on Escape and after a choice.
 * `items`: [{ key, label, onSelect, active?, to? render? }]
 */
export function Dropdown({ trigger, label, items, align = 'end', className, menuClassName }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const menuId = useId()

  useEffect(() => {
    if (!open) return
    const onDown = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={rootRef} className={cn('relative', className)}>
      <button
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-full"
      >
        {trigger}
      </button>
      {open && (
        <ul
          id={menuId}
          role="menu"
          className={cn(
            'absolute top-full z-50 mt-3 min-w-44 overflow-hidden rounded-xl border border-line bg-white py-1 text-navy shadow-pop',
            align === 'end' ? 'end-0' : 'start-0',
            menuClassName,
          )}
        >
          {items.map((item) => (
            <li key={item.key} role="none">
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false)
                  item.onSelect?.()
                }}
                className={cn(
                  'flex w-full items-center gap-3 px-4 py-2.5 text-start text-base hover:bg-surface',
                  item.active && 'font-bold text-primary',
                  item.danger && 'text-danger',
                )}
              >
                {item.icon}
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
