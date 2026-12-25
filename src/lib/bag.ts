import { findProduct, type Product } from '../data/products'
import { createStore } from './store'

export type Line = { slug: string; colour: string; size: string; qty: number }
export const MAX_QTY = 9

function parse(raw: unknown): Line[] {
  if (!Array.isArray(raw)) return []
  return raw.filter((l): l is Line => {
    const p = findProduct(l?.slug)
    return !!p && (p.colours.length ? p.colours.some((c) => c.name === l.colour) : l.colour === '') && p.sizes.includes(l.size) &&
      Number.isInteger(l.qty) && l.qty >= 1 && l.qty <= MAX_QTY
  })
}

const store = createStore<Line[]>('orevane:bag', [], parse)
export const useBag = store.use
const same = (a: Line, b: Omit<Line, 'qty'>) => a.slug === b.slug && a.colour === b.colour && a.size === b.size

export function addToBag(item: Omit<Line, 'qty'>) {
  const lines = store.get()
  store.set(
    lines.some((l) => same(l, item))
      ? lines.map((l) => (same(l, item) ? { ...l, qty: Math.min(MAX_QTY, l.qty + 1) } : l))
      : [...lines, { ...item, qty: 1 }],
  )
}
export const setQty = (item: Line, qty: number) =>
  store.set(store.get().map((l) => (same(l, item) ? { ...l, qty: Math.max(1, Math.min(MAX_QTY, qty)) } : l)))
export const removeLine = (item: Line) => store.set(store.get().filter((l) => !same(l, item)))

export const bagCount = (lines: Line[]) => lines.reduce((n, l) => n + l.qty, 0)
export const subtotal = (lines: Line[]) => lines.reduce((n, l) => n + l.qty * (findProduct(l.slug) as Product).price, 0)
