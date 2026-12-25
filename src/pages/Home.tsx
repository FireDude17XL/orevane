import { useEffect } from 'react'
import { Arrow } from '../components/Gallery'
import { HourControl } from '../components/HourControl'
import { HourImage } from '../components/HourImage'
import { Picture } from '../components/Picture'
import { ProductCard } from '../components/ProductCard'
import { Reveal } from '../components/Reveal'
import { campaign } from '../data/images'
import { findProduct, formatPrice, scents, studio, type Product } from '../data/products'
import { DEFAULT_MINUTE, getHour, setHour } from '../lib/hour'
import { Link } from '../lib/router'
import { useSnap } from '../lib/snap'

const preview = ['still-jacket', 'nocturne-bag', 'drape-shirt', 'arc-trousers'].map((s) => findProduct(s) as Product)
const hero = campaign('hero')
const heroTall = campaign('hero-tall')
let opened = false

/** On a first visit the light falls from 17:00 to the resting hour, which also shows what the control does. */
function useOpeningLight() {
  useEffect(() => {
    if (opened || getHour() !== DEFAULT_MINUTE || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    opened = true
    const began = performance.now()
    let last = 0
    let raf = 0
    setHour(0, false)
    const step = (now: number) => {
      if (getHour() !== last) return // the visitor has taken over
      const k = Math.min(1, Math.max(0, (now - began - 500) / 2600))
      last = DEFAULT_MINUTE * (1 - (1 - k) ** 3)
      setHour(last, false)
      last = getHour()
      if (k < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => {
      cancelAnimationFrame(raf)
      if (getHour() === last) setHour(DEFAULT_MINUTE, false)
    }
  }, [])
}

export function Home() {
  useOpeningLight()
  const { ref, at, go } = useSnap<HTMLUListElement>(scents.length)
  return (
    <>
      <section className="hero night" aria-labelledby="hero-title">
        <HourImage alt="The Meridian Coat stands upright and empty in cold evening light"
          wide={{ id: hero ?? 'coat-wide', focus: hero ? [0.72, 0.5] : [0.78, 0.32] }}
          tall={{ id: heroTall ?? hero ?? 'coat-wide', focus: heroTall ? [0.5, 0.2] : [0.78, 0.3] }} />
        <div className="hero-copy">
          <h1 id="hero-title" tabIndex={-1}>Silence has <em>presence.</em></h1>
          <p>Blue Hour, collection No. 01. Clothing for the short time between daylight and darkness.</p>
          <Link to="/collection/" className="button">Explore the collection</Link>
        </div>
        <HourControl className="hero-hour" />
      </section>

      <section className="statement ground">
        <p>A coat with no one in it can still fill a room. Blue Hour is six pieces to wear and three scents, each cut back until only the shape speaks.</p>
      </section>

      <section className="preview ground" aria-labelledby="preview-title">
        <div className="section-head">
          <h2 id="preview-title">The collection</h2>
          <Link to="/collection/" className="arrow-link">See all nine pieces</Link>
        </div>
        <div className="preview-grid">
          {preview.map((p) => <ProductCard key={p.slug} product={p} sizes="(max-width: 700px) 92vw, 46vw" />)}
        </div>
      </section>

      <section className="scents night" aria-labelledby="scents-title">
        <div className="scents-head">
          <h2 id="scents-title">Three scents for one evening</h2>
          <div>
            <p>Glacial for the last light, Blue Hour for the middle, Nocturne for after.</p>
            <Link to="/parfums/" className="button">Enter Parfums</Link>
          </div>
        </div>
        <ul ref={ref}>
          {scents.map((p) => (
            <li key={p.slug}>
              <Link to={`/collection/${p.slug}/`}>
                <Picture id={studio(p)} alt={p.alt} sizes="(max-width: 700px) 78vw, 34vw" />
                <h3>{p.name}</h3>
                <p>{p.materials.join(', ')}</p>
                <p>{formatPrice(p.price)}</p>
              </Link>
            </li>
          ))}
        </ul>
        <div className="snap-bar">
          <button className="step" aria-label="Previous scent" disabled={at === 0} onClick={() => go(at - 1)}><Arrow back /></button>
          <p aria-live="polite">{at + 1} / {scents.length}</p>
          <button className="step" aria-label="Next scent" disabled={at === scents.length - 1} onClick={() => go(at + 1)}><Arrow /></button>
        </div>
      </section>

      <section className="edit night" aria-labelledby="edit-title">
        <Reveal className="edit-wide"><Picture id={campaign('look-boot') ?? 'boot-wide'} alt="The Veil Boot standing in deep blue light" sizes="100vw" /></Reveal>
        <div className="edit-body">
          <div className="edit-copy">
            <h2 id="edit-title">One evening, nine frames</h2>
            <p>The lookbook begins at five o’clock and ends at six. Walk through it at your own pace and watch the light leave.</p>
            <Link to="/lookbook/" className="button">Open the lookbook</Link>
          </div>
          <Reveal className="edit-a"><Picture id="drape-shirt-detail" alt="Silk falling in folds across the Drape Shirt" sizes="(max-width: 700px) 60vw, 34vw" /></Reveal>
          <Reveal className="edit-b"><Picture id={campaign('look-bag') ?? 'nocturne-bag-late'} alt="The Nocturne Bag after dark" sizes="(max-width: 700px) 44vw, 22vw" /></Reveal>
        </div>
      </section>

      <section className="intro ground" aria-labelledby="intro-title">
        <Reveal className="intro-image"><Picture id={campaign('look-jacket') ?? 'jacket-wide'} alt="The Still Jacket suspended against a bare blue-grey wall" sizes="(max-width: 900px) 100vw, 58vw" /></Reveal>
        <div className="intro-copy">
          <h2 id="intro-title">Built like a room, worn like a shadow</h2>
          <p>OREVANE starts with architecture: a wall, an opening, and the light that comes through. Each piece is cut to hold one clear line, and everything that would interrupt it is taken away.</p>
          <Link to="/maison/" className="arrow-link">Read about the Maison</Link>
        </div>
      </section>
    </>
  )
}
