import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from './useReducedMotion'

const easeOut = (t) => 1 - (1 - t) ** 3

/**
 * Tweens from the previous value to `value` and renders `format(current)`.
 * With `start` false it waits (e.g. until scrolled into view), then counts up from `from`.
 */
export function useTween(value, { duration = 600, from, start = true } = {}) {
  const reduced = useReducedMotion()
  const [shown, setShown] = useState(from ?? value)
  const shownRef = useRef(from ?? value)

  useEffect(() => {
    if (!start) return
    const begin = shownRef.current
    if (reduced || begin === value) {
      shownRef.current = value
      setShown(value)
      return
    }
    let frame
    const t0 = performance.now()
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / duration)
      const v = begin + (value - begin) * easeOut(p)
      shownRef.current = v
      setShown(v)
      if (p < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value, duration, start, reduced])

  return shown
}
