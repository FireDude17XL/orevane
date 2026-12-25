import { useCallback, useEffect, useRef, useState } from 'react'
import { stillMotion } from './media'

/** Tracks and drives a horizontal scroll-snap row. Swiping stays native. */
export function useSnap<T extends HTMLElement>(count: number) {
  const ref = useRef<T>(null)
  const [at, setAt] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    const read = () => {
      raf = 0
      if (el.scrollWidth <= el.clientWidth + 1) return
      const items = [...el.children] as HTMLElement[]
      const end = el.scrollLeft >= el.scrollWidth - el.clientWidth - 2
      const near = items.reduce((best, item, i) => (Math.abs(item.offsetLeft - el.scrollLeft) < Math.abs(items[best].offsetLeft - el.scrollLeft) ? i : best), 0)
      setAt(end ? items.length - 1 : near)
    }
    const on = () => { raf ||= requestAnimationFrame(read) }
    el.addEventListener('scroll', on, { passive: true })
    return () => { el.removeEventListener('scroll', on); cancelAnimationFrame(raf) }
  }, [])

  const go = useCallback((n: number) => {
    const to = Math.max(0, Math.min(count - 1, n))
    const el = ref.current
    const item = el?.children[to] as HTMLElement | undefined
    if (el && item && el.scrollWidth > el.clientWidth + 1) el.scrollTo({ left: item.offsetLeft, behavior: stillMotion() ? 'instant' : 'smooth' })
    else setAt(to)
  }, [count])
  return { ref, at, go }
}
