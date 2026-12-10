import { cn } from '@/lib/cn'

/**
 * Shows an SVG asset from the design in the current text colour (CSS mask),
 * so the same icon works on the white and the transparent header.
 */
export function MaskIcon({ src, size = 24, className, flip = false }) {
  return (
    <span
      aria-hidden
      className={cn('inline-block shrink-0 bg-current', flip && 'rtl:-scale-x-100', className)}
      style={{
        width: size,
        height: size,
        maskImage: `url("${src}")`,
        WebkitMaskImage: `url("${src}")`,
        maskSize: 'contain',
        WebkitMaskSize: 'contain',
        maskRepeat: 'no-repeat',
        WebkitMaskRepeat: 'no-repeat',
        maskPosition: 'center',
        WebkitMaskPosition: 'center',
      }}
    />
  )
}
