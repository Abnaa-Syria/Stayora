import { DotLine } from './DotLine'
import { cn } from '@/lib/cn'

/**
 * Eyebrow with the dotted underline, then a large title.
 * Wrap the highlighted words of `title` in <Highlight>.
 */
export function SectionHeading({ eyebrow, title, description, align = 'start', actions, as: Tag = 'h2', className }) {
  const center = align === 'center'
  return (
    <div data-reveal className={cn('flex flex-col gap-4', center && 'items-center text-center', className)}>
      {eyebrow && (
        <div className={cn('inline-flex flex-col gap-1', center ? 'self-center' : 'self-start')}>
          <span className="text-lg font-bold text-primary md:text-2xl">{eyebrow}</span>
          <DotLine className="w-[calc(100%+1rem)] -ms-2" />
        </div>
      )}
      <div className={cn('flex w-full flex-col gap-4', center ? 'items-center' : 'lg:flex-row lg:items-end lg:justify-between')}>
        <div className={cn('flex flex-col gap-3', center && 'items-center')}>
          <Tag className="text-3xl leading-tight font-bold text-navy md:text-[44px] lg:text-[54px]">{title}</Tag>
          {description && <p className="max-w-2xl text-base text-muted">{description}</p>}
        </div>
        {actions}
      </div>
    </div>
  )
}

export function Highlight({ children }) {
  return <span className="text-primary">{children}</span>
}
