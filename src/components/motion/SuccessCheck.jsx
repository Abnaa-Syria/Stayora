/** Green badge whose check mark draws itself, with a ring pulsing out. */
export function SuccessCheck() {
  return (
    <span className="relative flex size-16 items-center justify-center">
      <span aria-hidden className="absolute inset-0 animate-ring rounded-full bg-success" />
      <span className="relative flex size-16 animate-[pop-in_0.4s_var(--ease-spring)_both] items-center justify-center rounded-full bg-success text-white">
        <svg viewBox="0 0 24 24" className="size-9" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M5 12.5l4.5 4.5L19 7.5" pathLength="1" strokeDasharray="1" className="animate-draw" />
        </svg>
      </span>
    </span>
  )
}
