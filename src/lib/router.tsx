import { useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent } from 'react'
import { flushSync } from 'react-dom'
import { stillMotion } from './media'

const base = import.meta.env.BASE_URL.replace(/\/$/, '')
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
window.addEventListener('popstate', emit)

/** App paths look like "/collection/". GitHub Pages serves each as a real folder. */
const current = () => {
  const p = location.pathname.startsWith(base) ? location.pathname.slice(base.length) : location.pathname
  return (p.endsWith('/') ? p : `${p}/`) + location.search
}
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => void listeners.delete(l)
}

export function useLocation() {
  const [path, search = ''] = useSyncExternalStore(subscribe, current).split('?')
  return { path, query: new URLSearchParams(search) }
}
export const href = (to: string) => base + to

export function navigate(to: string, { replace = false } = {}) {
  const samePage = to.split('?')[0] === current().split('?')[0]
  const move = () => {
    history[replace ? 'replaceState' : 'pushState'](null, '', href(to))
    flushSync(emit)
    if (!samePage) window.scrollTo({ top: 0, behavior: 'instant' })
  }
  // The next page opens through the O of the monogram. Browsers without view transitions just change page.
  if (samePage || !document.startViewTransition || stillMotion()) move()
  else document.startViewTransition(move)
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }
export function Link({ to, onClick, ...rest }: LinkProps) {
  const go = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    navigate(to)
  }
  return <a {...rest} href={href(to)} onClick={go} />
}
