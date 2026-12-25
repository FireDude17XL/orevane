import { useEffect, useRef, useState } from 'react'
import type { View } from '../data/products'
import { useSnap } from '../lib/snap'
import { Dialog } from './Dialog'
import { Picture } from './Picture'

/** Swiped as a snap row on small screens, crossfaded beside thumbnails on large ones. */
export function Gallery({ views, name }: { views: View[]; name: string }) {
  const { ref, at, go } = useSnap<HTMLDivElement>(views.length)
  const [open, setOpen] = useState(false)
  const opener = `Enlarge ${name}, ${views[at].label.toLowerCase()}`
  return (
    <section className="gallery" aria-label={`Photographs of ${name}`}>
      <div className="thumbs" role="group" aria-label="Choose a photograph">
        {views.map((v, i) => (
          <button key={v.id} aria-pressed={i === at} aria-label={v.label} onClick={() => go(i)}><Picture id={v.id} alt="" sizes="80px" /></button>
        ))}
      </div>
      <div className="stage">
        <div className="slides" ref={ref}>
          {views.map((v, i) => (
            <figure key={v.id} className={i === at ? 'is-on' : ''} aria-hidden={i !== at}>
              <Picture id={v.id} alt={v.alt} sizes="(max-width: 999px) 100vw, 50vw" eager={i === 0} />
            </figure>
          ))}
        </div>
        <button className="enlarge" aria-label={opener} aria-haspopup="dialog" onClick={() => setOpen(true)} />
        <div className="stage-bar">
          <button className="step" aria-label="Previous photograph" disabled={at === 0} onClick={() => go(at - 1)}><Arrow back /></button>
          <p aria-live="polite"><span className="visually-hidden">Photograph </span>{at + 1} / {views.length}<span className="stage-label">{views[at].label}</span></p>
          <button className="step" aria-label="Next photograph" disabled={at === views.length - 1} onClick={() => go(at + 1)}><Arrow /></button>
        </div>
      </div>
      <Dialog open={open} onClose={() => setOpen(false)} label={`${name}, enlarged`} className="zoom">
        {open && <Zoom views={views} at={at} go={go} onClose={() => setOpen(false)} />}
      </Dialog>
    </section>
  )
}

export const Arrow = ({ back }: { back?: boolean }) => (
  <svg viewBox="0 0 32 12" aria-hidden="true" fill="none" stroke="currentColor" style={back ? { transform: 'scaleX(-1)' } : undefined}><path d="M0 6h31M25.500.500 31 6l-5.500 5.500" /></svg>
)

function Zoom({ views, at, go, onClose }: { views: View[]; at: number; go: (n: number) => void; onClose: () => void }) {
  const [near, setNear] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const aim = useRef<[number, number]>([0.5, 0.3])
  const v = views[at]

  useEffect(() => {
    const el = box.current
    if (!el || !near) return
    el.scrollTo((el.scrollWidth - el.clientWidth) * aim.current[0], (el.scrollHeight - el.clientHeight) * aim.current[1])
  }, [near])

  const step = (n: number) => { setNear(false); go(n) }
  return (
    <div className="zoom-body" onKeyDown={(e) => {
      if (near) return
      if (e.key === 'ArrowRight') step(at + 1)
      if (e.key === 'ArrowLeft') step(at - 1)
    }}>
      <div className="zoom-head">
        <p>{v.label}, {at + 1} / {views.length}</p>
        <button className="text-button" onClick={onClose}>Close</button>
      </div>
      <div className={`zoom-view ${near ? 'is-near' : ''}`} ref={box} tabIndex={near ? 0 : undefined} role={near ? 'region' : undefined} aria-label={near ? 'Enlarged photograph, scroll to move' : undefined}>
        <button aria-label={near ? 'Zoom out' : 'Zoom in'} onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          aim.current = e.detail ? [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height] : [0.5, 0.3]
          setNear(!near)
        }}><Picture id={v.id} alt={v.alt} sizes="200vw" eager /></button>
      </div>
      <div className="stage-bar">
        <button className="step" aria-label="Previous photograph" disabled={at === 0} onClick={() => step(at - 1)}><Arrow back /></button>
        <p>{near ? 'Scroll to look around' : 'Select to move closer'}</p>
        <button className="step" aria-label="Next photograph" disabled={at === views.length - 1} onClick={() => step(at + 1)}><Arrow /></button>
      </div>
    </div>
  )
}
