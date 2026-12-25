import { useState } from 'react'
import { findProduct, formatPrice, studio } from '../data/products'
import { bagCount, MAX_QTY, type Line, removeLine, setQty, subtotal, useBag } from '../lib/bag'
import { Link } from '../lib/router'
import { Dialog } from './Dialog'
import { Emblem } from './Logo'
import { Picture } from './Picture'

const describe = ({ colour, size }: Line) => [colour, /^\d+$/.test(size) ? `size ${size}` : size.replace('One', 'one')].filter(Boolean).join(', ')

export function Bag({ open, added, onClose }: { open: boolean; added?: string; onClose: () => void }) {
  const lines = useBag()
  const [demo, setDemo] = useState(false)
  const count = bagCount(lines)
  const close = () => { setDemo(false); onClose() }
  return (
    <Dialog open={open} onClose={close} label="Your bag" className="bag">
      <header className="drawer-head">
        <h2>Your bag</h2>
        <button className="text-button" onClick={close}>Close</button>
      </header>
      {added && lines.some((l) => l.slug === added) && <p className="bag-added" role="status">{findProduct(added)?.name} is in your bag.</p>}
      <p className="visually-hidden" role="status">{count === 0 ? 'Your bag is empty' : `${count} ${count === 1 ? 'piece' : 'pieces'} in your bag, subtotal ${formatPrice(subtotal(lines))}`}</p>
      {lines.length === 0 ? (
        <div className="bag-empty">
          <Emblem className="bag-emblem" />
          <p className="bag-empty-title">Nothing here yet.</p>
          <p>Pieces you add are kept on this device, so you can leave and come back to them.</p>
          <Link to="/collection/" className="button" onClick={close}>View the collection</Link>
        </div>
      ) : (
        <>
          <ul className="bag-lines">
            {lines.map((l) => {
              const p = findProduct(l.slug)
              if (!p) return null
              return (
                <li key={`${l.slug}|${l.colour}|${l.size}`} className="bag-line">
                  <Link to={`/collection/${p.slug}/`} onClick={close} tabIndex={-1} aria-hidden="true">
                    <Picture id={studio(p)} alt="" sizes="96px" />
                  </Link>
                  <div>
                    <Link to={`/collection/${p.slug}/`} onClick={close} className="bag-name">{p.name}</Link>
                    <p className="bag-options">{describe(l)}</p>
                    <div className="qty" role="group" aria-label={`Quantity of ${p.name}, ${describe(l)}`}>
                      <button aria-label="One fewer" disabled={l.qty <= 1} onClick={() => setQty(l, l.qty - 1)}>−</button>
                      <span>{l.qty}</span>
                      <button aria-label="One more" disabled={l.qty >= MAX_QTY} onClick={() => setQty(l, l.qty + 1)}>+</button>
                    </div>
                  </div>
                  <div className="bag-end">
                    <p>{formatPrice(p.price * l.qty)}</p>
                    <button className="text-button" aria-label={`Remove ${p.name}, ${describe(l)}`} onClick={() => removeLine(l)}>Remove</button>
                  </div>
                </li>
              )
            })}
          </ul>
          <footer className="bag-foot">
            <p className="bag-total"><span>Subtotal</span><span>{formatPrice(subtotal(lines))}</span></p>
            {demo ? (
              <p className="bag-demo" role="status">This is where the showcase ends. OREVANE is a fictional house, so there is no checkout, no charge and no order. Your bag stays as you left it.</p>
            ) : (
              <button className="button button-full" onClick={() => setDemo(true)}>Demo checkout</button>
            )}
          </footer>
        </>
      )}
    </Dialog>
  )
}
