import { useCallback, useEffect, useRef, useState } from 'react'
import { Arrow } from '../components/Gallery'
import { Picture } from '../components/Picture'
import { frames } from '../data/lookbook'
import { findProduct } from '../data/products'
import { Link } from '../lib/router'

const last = frames.length - 1

export function Lookbook() {
  const [at, setAt] = useState(0)
  const [seen, setSeen] = useState(1) // frames mounted so far, so later images load only when near
  const down = useRef<number | null>(null)
  const go = useCallback((n: number) => {
    const to = Math.max(0, Math.min(last, n))
    setAt(to)
    setSeen((s) => Math.max(s, to + 1))
  }, [])

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      // The timeline answers its own keys.
      if (e.target instanceof HTMLInputElement || document.querySelector('dialog[open]') || e.metaKey || e.ctrlKey || e.altKey) return
      const move = { ArrowRight: at + 1, ArrowLeft: at - 1 }[e.key]
      if (move === undefined) return
      e.preventDefault()
      go(move)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [at, go])

  const f = frames[at]
  const piece = findProduct(f.slug)
  return (
    <section className="lookbook night" aria-labelledby="look-title" style={{ '--walk': at / last } as React.CSSProperties}>
      <h1 id="look-title" className="visually-hidden" tabIndex={-1}>Blue Hour lookbook</h1>
      <div className="look-stage"
        onPointerDown={(e) => { down.current = e.clientX }}
        onPointerCancel={() => { down.current = null }}
        onPointerUp={(e) => {
          if (down.current === null) return
          const dx = e.clientX - down.current
          down.current = null
          if (Math.abs(dx) > 45) go(at + (dx < 0 ? 1 : -1))
        }}>
        {frames.map((x, i) => i <= seen && (
          <div key={x.shot} className={`look-frame ${i === at ? 'is-on' : ''}`} aria-hidden={i !== at} style={{ '--focus': x.focus ?? '50% 50%' } as React.CSSProperties}>
            <Picture id={x.shot} alt={findProduct(x.slug)?.alt ?? ''} sizes="(max-width: 1000px) 100vw, 66vw" eager={i < 2} />
            {x.over && <span style={{ opacity: x.amount }}><Picture id={x.over} alt="" sizes="(max-width: 1000px) 100vw, 66vw" eager={i < 2} /></span>}
          </div>
        ))}
      </div>
      <div className="look-copy">
        <div aria-live="polite">
          <p className="look-time">{f.time}</p>
          <p className="look-text">{f.text}</p>
        </div>
        {piece && <Link className="arrow-link" to={`/collection/${piece.slug}/`}>{piece.name}</Link>}
      </div>
      <div className="look-controls hour">
        <button className="step" aria-label="Earlier" onClick={() => go(at - 1)} disabled={at === 0}><Arrow back /></button>
        <input type="range" min={0} max={last} step={1} value={at} aria-label="Frame"
          aria-valuetext={`${f.time}, frame ${at + 1} of ${frames.length}, ${piece?.name}`}
          style={{ '--at': at / last, '--ticks': last } as React.CSSProperties} onChange={(e) => go(Number(e.target.value))} />
        <button className="step" aria-label="Later" onClick={() => go(at + 1)} disabled={at === last}><Arrow /></button>
        <p className="look-count" aria-hidden="true">{at + 1} / {frames.length}</p>
      </div>
    </section>
  )
}
