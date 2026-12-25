import { useCallback, useEffect, useRef, useState } from 'react'
import { Picture } from '../components/Picture'
import { frames } from '../data/lookbook'
import { findProduct } from '../data/products'
import { Link } from '../lib/router'

export function Lookbook() {
  const [at, setAt] = useState(0)
  const [seen, setSeen] = useState(1) // frames mounted so far, so later images load only when near
  const down = useRef<number | null>(null)
  const go = useCallback((n: number) => {
    const to = Math.max(0, Math.min(frames.length - 1, n))
    setAt(to)
    setSeen((s) => Math.max(s, to + 1))
  }, [])

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (document.querySelector('dialog[open]') || e.metaKey || e.ctrlKey || e.altKey) return
      const move = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: frames.length - 1 }[e.key]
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
    <section className="lookbook night" aria-labelledby="look-title" style={{ '--walk': at / (frames.length - 1) } as React.CSSProperties}>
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
          <div key={x.shot} className={`look-frame ${i === at ? 'is-on' : ''}`} aria-hidden={i !== at} style={{ '--focus': x.focus ?? '50% 60%' } as React.CSSProperties}>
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
        <p className="look-piece">{piece && <Link className="arrow-link" to={`/collection/${piece.slug}/`}>{piece.name}</Link>}</p>
      </div>
      <div className="look-controls">
        <button className="text-button" onClick={() => go(at - 1)} disabled={at === 0}>Earlier</button>
        <ol className="look-line">
          {frames.map((x, i) => (
            <li key={x.shot}><button aria-label={`Frame ${i + 1} of ${frames.length}, ${x.time}`} aria-current={i === at ? 'true' : undefined} onClick={() => go(i)} /></li>
          ))}
        </ol>
        <button className="text-button" onClick={() => go(at + 1)} disabled={at === frames.length - 1}>Later</button>
      </div>
    </section>
  )
}
