import { useEffect, useState } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

/**
 * Cycles through words with a soft blur-in. Purely visual: give the heading its full text for
 * screen readers separately (this is aria-hidden).
 */
export function RotatingWord({ words, interval = 2600, className }) {
  const [index, setIndex] = useState(0)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (reduced || words.length < 2) return
    const id = setInterval(() => setIndex((i) => (i + 1) % words.length), interval)
    return () => clearInterval(id)
  }, [reduced, words.length, interval])

  return (
    <span aria-hidden className={className}>
      <span key={index} className="inline-block animate-word-in">
        {words[index % words.length]}
      </span>
    </span>
  )
}
