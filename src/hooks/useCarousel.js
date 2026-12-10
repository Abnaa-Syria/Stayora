import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import useEmblaCarousel from 'embla-carousel-react'

/** Embla carousel state; follows the page direction so arrows keep their meaning in Arabic. */
export function useCarousel(options) {
  const { i18n } = useTranslation()
  const [ref, embla] = useEmblaCarousel({ align: 'start', direction: i18n.dir(), ...options })
  const [state, setState] = useState({ canPrev: false, canNext: false })

  useEffect(() => {
    if (!embla) return
    const update = () => setState({ canPrev: embla.canScrollPrev(), canNext: embla.canScrollNext() })
    update()
    embla.on('select', update).on('reInit', update)
    return () => embla.off('select', update).off('reInit', update)
  }, [embla])

  useEffect(() => {
    embla?.reInit({ direction: i18n.dir() })
  }, [embla, i18n.language, i18n])

  const prev = useCallback(() => embla?.scrollPrev(), [embla])
  const next = useCallback(() => embla?.scrollNext(), [embla])
  return { ref, prev, next, ...state }
}
