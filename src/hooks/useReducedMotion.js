import { useMediaQuery } from './useMediaQuery'

/** True when the visitor asked their device for less motion. */
export const useReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)')
