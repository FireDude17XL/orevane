import { findProduct, type Product } from '../data/products'
import { createStore } from './store'

export type Line = { slug: string; colour: string; size: string; qty: number }
export const MAX_QTY = 9

function parse(raw: unknown): Line[] {
  if (!Array.isArray(raw)) return []
  const lines: Line[] = []
  for (const l of raw) {
    const p = findProduct(l?.slug)
    if (!p || !p.sizes.includes(l.size) || !Number.isInteger(l.qty) || l.qty < 1 || l.qty > MAX_QTY) continue
    // Bags saved when pieces had several colors move to the photographed one.
    const colour = p.colour?.name ?? ''
    const twin = lines.find((x) => x.slug === l.slug && x.size === l.size)
    if (twin) twin.qty = Math.min(MAX_QTY, twin.qty + l.qty)
    else lines.push({ slug: l.slug, colour, size: l.size, qty: l.qty })
  }
  return lines
}

const store = createStore<Line[]>('orevane:bag', [], parse)
export const useBag = store.use
const same = (a: Line, b: Omit<Line, 'qty'>) => a.slug === b.slug && a.colour === b.colour && a.size === b.size

export function addToBag(product: Product, size: string) {
  const item = { slug: product.slug, colour: product.colour?.name ?? '', size }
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
