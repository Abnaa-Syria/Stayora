import { useEffect, useRef, useState } from 'react'

/** [ref, inView]: becomes true once the element scrolls into view, then stays true. */
export function useInView(options = { threshold: 0.4 }) {
  const ref = useRef(null)
  // Without IntersectionObserver there is nothing to wait for.
  const [inView, setInView] = useState(() => typeof IntersectionObserver === 'undefined')
  useEffect(() => {
    const el = ref.current
    if (!el || inView) return
    const io = new IntersectionObserver(([entry]) => entry.isIntersecting && setInView(true), options)
    io.observe(el)
    return () => io.disconnect()
  }, [inView, options])
  return [ref, inView]
}
