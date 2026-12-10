import { useEffect, useRef } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const COLORS = ['#0f6ae5', '#ffbf4f', '#12a150', '#246bfd', '#ff7a59', '#ffffff']

/** One celebratory burst over the page (booking confirmed). Draws on a canvas, then removes itself. */
export function Confetti({ pieces = 140, duration = 2600 }) {
  const ref = useRef(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (reduced) return
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const dpr = window.devicePixelRatio || 1
    const resize = () => {
      canvas.width = innerWidth * dpr
      canvas.height = innerHeight * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    const parts = Array.from({ length: pieces }, (_, i) => {
      const fromLeft = i % 2 === 0
      return {
        x: fromLeft ? innerWidth * 0.2 : innerWidth * 0.8,
        y: innerHeight * 0.35,
        vx: (fromLeft ? 1 : -1) * (2 + Math.random() * 7),
        vy: -(6 + Math.random() * 9),
        size: 6 + Math.random() * 6,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.3,
        color: COLORS[i % COLORS.length],
      }
    })
    let frame
    const t0 = performance.now()
    const tick = (now) => {
      const elapsed = now - t0
      ctx.clearRect(0, 0, innerWidth, innerHeight)
      ctx.globalAlpha = Math.max(0, 1 - Math.max(0, elapsed - duration * 0.6) / (duration * 0.4))
      for (const p of parts) {
        p.vy += 0.28
        p.vx *= 0.99
        p.x += p.vx
        p.y += p.vy
        p.rot += p.vr
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rot)
        ctx.fillStyle = p.color
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2)
        ctx.restore()
      }
      if (elapsed < duration) frame = requestAnimationFrame(tick)
      else ctx.clearRect(0, 0, innerWidth, innerHeight)
    }
    frame = requestAnimationFrame(tick)
    window.addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
    }
  }, [reduced, pieces, duration])

  if (reduced) return null
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-50 size-full print:hidden" />
}
