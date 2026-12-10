import { Link } from 'react-router'
import { LoaderCircle } from 'lucide-react'
import { cn } from '@/lib/cn'

const VARIANTS = {
  primary: 'bg-primary text-white hover:bg-primary-dark hover:shadow-[0_8px_24px_rgba(15,106,229,0.35)] disabled:bg-primary/50 disabled:shadow-none',
  outline: 'border border-primary text-primary hover:bg-primary-soft disabled:opacity-50',
  'outline-light': 'border border-white text-white hover:bg-white/10',
  light: 'bg-white text-navy hover:bg-white/90',
  ghost: 'text-navy hover:bg-surface disabled:opacity-50',
  soft: 'bg-surface text-navy hover:bg-line disabled:opacity-60',
  link: 'text-primary hover:underline underline-offset-4 !px-0 !h-auto',
}

const SIZES = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-11 px-6 text-base',
  lg: 'h-14 px-8 text-lg',
}

/**
 * Pill button from the design. Renders a router <Link> when `to` is given.
 */
export function Button({
  as,
  to,
  variant = 'primary',
  size = 'md',
  loading = false,
  block = false,
  className,
  children,
  disabled,
  ...props
}) {
  const classes = cn(
    'inline-flex items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap transition-[color,background-color,border-color,box-shadow,scale] duration-200 active:scale-[0.97] disabled:active:scale-100',
    'disabled:cursor-not-allowed',
    VARIANTS[variant],
    SIZES[size],
    block && 'w-full',
    className,
  )

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    )
  }

  const Tag = as ?? 'button'
  return (
    <Tag
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...(Tag === 'button' && { type: props.type ?? 'button' })}
      {...props}
    >
      {loading && <LoaderCircle className="size-5 animate-spin" aria-hidden />}
      {children}
    </Tag>
  )
}
