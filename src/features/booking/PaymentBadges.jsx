import { cn } from '@/lib/cn'

const box = 'inline-flex h-7 items-center justify-center rounded-md border px-1.5'
const light = 'border-line bg-white'

/** Small brand marks for the payment options. Decorative: the option's text names the brand. */
export function BrandBadge({ brand, className }) {
  if (brand === 'visa')
    return (
      <span aria-hidden className={cn(box, light, 'w-11 text-[13px] font-black tracking-tight text-[#1a1f71] italic', className)}>
        VISA
      </span>
    )
  if (brand === 'mastercard')
    return (
      <span aria-hidden className={cn(box, light, 'w-11', className)}>
        <svg viewBox="0 0 32 20" className="h-4">
          <circle cx="12" cy="10" r="8" fill="#eb001b" />
          <circle cx="20" cy="10" r="8" fill="#f79e1b" fillOpacity=".85" />
        </svg>
      </span>
    )
  if (brand === 'mada')
    return (
      <span aria-hidden className={cn(box, light, 'w-11 gap-0.5 text-[12px] font-bold text-[#1e1e1e]', className)}>
        <span className="flex flex-col gap-px">
          <span className="block h-1 w-2.5 rounded-sm bg-[#84b740]" />
          <span className="block h-1 w-2.5 rounded-sm bg-[#259bd6]" />
        </span>
        mada
      </span>
    )
  if (brand === 'applePay')
    return (
      <span aria-hidden className={cn(box, 'gap-0.5 border-black bg-black px-2 text-[13px] font-semibold text-white', className)}>
        <svg viewBox="0 0 24 24" className="size-3.5">
          <path
            fill="currentColor"
            d="M16.4 12.6c0-2.5 2-3.7 2.1-3.8a4.6 4.6 0 0 0-3.6-2c-1.5-.2-3 .9-3.8.9-.8 0-2-.9-3.3-.8A4.9 4.9 0 0 0 3.7 9.4c-1.8 3.1-.5 7.6 1.3 10.1.8 1.2 1.8 2.6 3.1 2.5 1.2 0 1.7-.8 3.2-.8s1.9.8 3.2.8c1.3 0 2.2-1.2 3-2.4a10 10 0 0 0 1.4-2.8 4.3 4.3 0 0 1-2.5-4.2ZM14 5.2a4.4 4.4 0 0 0 1-3.2 4.5 4.5 0 0 0-2.9 1.5 4.2 4.2 0 0 0-1 3.1c1.1 0 2.2-.6 2.9-1.4Z"
          />
        </svg>
        Pay
      </span>
    )
  return null
}
