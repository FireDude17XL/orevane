import { useCallback, useSyncExternalStore } from 'react'

export const TALL_SCREEN = '(max-aspect-ratio: 4/5)'

export function useMedia(query: string) {
  const subscribe = useCallback((l: () => void) => {
    const m = matchMedia(query)
    m.addEventListener('change', l)
    return () => m.removeEventListener('change', l)
  }, [query])
  return useSyncExternalStore(subscribe, () => matchMedia(query).matches)
}
export const stillMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches
