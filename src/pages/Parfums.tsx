import { useState } from 'react'
import { NotePlate } from '../components/NotePlate'
import { Picture } from '../components/Picture'
import { Reveal } from '../components/Reveal'
import { campaign } from '../data/images'
import { formatPrice, scents, studio, type Product } from '../data/products'
import { addToBag } from '../lib/bag'
import { TALL_SCREEN, useMedia } from '../lib/media'
import { Link } from '../lib/router'

const lookFor: Record<string, string> = { 'cologne-glacial': 'look-glacial', 'cologne-blue-hour': 'look-blue-hour', 'cologne-nocturne': 'look-nocturne' }
const portrait = (p: Product) => campaign(lookFor[p.slug]) ?? `${p.slug}-square`
const notes = scents.flatMap((p) => p.materials.map((note) => ({ note, scent: p })))

export function Parfums({ onAdded }: { onAdded: (slug: string) => void }) {
  const [picked, setPicked] = useState(notes[4])
  const tall = useMedia(TALL_SCREEN)
  const scene = (tall && campaign('parfums-tall')) || campaign('parfums')
  const add = (p: Product) => { addToBag(p, p.sizes[0]); onAdded(p.slug) }

  return (
    <>
      <section className="parfums-hero night" aria-labelledby="parfums-title">
        {scene
          ? <Picture className="parfums-scene" id={scene} alt="Three OREVANE perfume bottles on dark stone above still water" sizes="100vw" eager />
          : <div className="parfums-trio">{scents.map((p) => <Picture key={p.slug} id={studio(p)} alt={p.alt} sizes="(max-width: 700px) 60vw, 34vw" eager />)}</div>}
        <div className="parfums-copy">
          <h1 id="parfums-title" tabIndex={-1}>Parfums</h1>
          <p>One evening, worn on the skin. Three scents follow the light from five o’clock to six.</p>
          <a href="#scents" className="button">Meet the three</a>
        </div>
      </section>

      <div id="scents">
        {scents.map((p) => (
          <section key={p.slug} className={`scent scent-${p.slug.replace('cologne-', '')}`} aria-labelledby={p.slug}>
            <Reveal className="scent-image"><Picture id={portrait(p)} alt={p.alt} sizes="(max-width: 900px) 100vw, 58vw" /></Reveal>
            <div className="scent-copy">
              <p className="scent-hour">{p.scent?.hour}</p>
              <h2 id={p.slug}>{p.name}</h2>
              <p className="scent-mood">{p.scent?.mood}</p>
              <ul className="scent-notes" aria-label={`Notes in ${p.name}`}>
                {p.materials.map((n) => <li key={n}><NotePlate note={n} />{n}</li>)}
              </ul>
              <p className="scent-price">Eau de parfum, 100 ml <span>{formatPrice(p.price)}</span></p>
              <div className="actions">
                <button className="button" onClick={() => add(p)} aria-label={`Add ${p.name} to bag`}>Add to bag</button>
                <Link className="arrow-link" to={`/collection/${p.slug}/`} aria-label={`About ${p.name}`}>About this scent</Link>
              </div>
            </div>
          </section>
        ))}
      </div>

      <section className="finder night" aria-labelledby="finder-title">
        <div className="finder-head">
          <h2 id="finder-title">Start with something you love</h2>
          <p>Choose one of the nine notes to find the scent it belongs to.</p>
        </div>
        <div className="finder-notes" role="group" aria-label="Scent notes">
          {notes.map((n) => (
            <button key={n.note} aria-pressed={n === picked} className={n.scent === picked.scent ? 'is-kin' : ''} onClick={() => setPicked(n)}>
              <NotePlate note={n.note} /><span>{n.note}</span>
            </button>
          ))}
        </div>
        <div className="finder-result">
          <div className="finder-bottles">
            {scents.map((p) => <span key={p.slug} className={p === picked.scent ? 'is-on' : ''}><Picture id={studio(p)} alt="" sizes="(max-width: 700px) 92vw, 30vw" /></span>)}
          </div>
          <div aria-live="polite">
            <p className="finder-name">{picked.scent.name}</p>
            <p>{picked.note} meets {picked.scent.materials.filter((m) => m !== picked.note).join(' and ').toLowerCase()}. {picked.scent.scent?.character}.</p>
            <Link className="arrow-link" to={`/collection/${picked.scent.slug}/`}>See {picked.scent.name}</Link>
          </div>
        </div>
      </section>

      <section className="compare ground" aria-labelledby="compare-title">
        <h2 id="compare-title">Side by side</h2>
        <div className="compare-table">
          <table>
            <thead><tr><td />{scents.map((p) => <th key={p.slug} scope="col"><Link to={`/collection/${p.slug}/`}>{p.name}</Link></th>)}</tr></thead>
            <tbody>
              <tr><th scope="row">Hour</th>{scents.map((p) => <td key={p.slug}>{p.scent?.hour}</td>)}</tr>
              <tr><th scope="row">Character</th>{scents.map((p) => <td key={p.slug}>{p.scent?.character}</td>)}</tr>
              <tr><th scope="row">Notes</th>{scents.map((p) => <td key={p.slug}>{p.materials.join(', ')}</td>)}</tr>
              <tr><th scope="row">Glass</th>{scents.map((p) => <td key={p.slug}>{p.scent?.glass}</td>)}</tr>
              <tr><th scope="row">100 ml</th>{scents.map((p) => <td key={p.slug}>{formatPrice(p.price)}</td>)}</tr>
            </tbody>
          </table>
        </div>
        <p className="note">The scents are fictional, so these are impressions rather than test results.</p>
      </section>
    </>
  )
}
