import { useEffect, useRef, useState } from 'react'
import { Gallery } from '../components/Gallery'
import { NotePlate } from '../components/NotePlate'
import { ProductCard } from '../components/ProductCard'
import { formatPrice, products, views, type Product } from '../data/products'
import { addToBag } from '../lib/bag'
import { stillMotion } from '../lib/media'
import { Link } from '../lib/router'

export function ProductPage({ product: p, onAdded }: { product: Product; onAdded: (slug: string) => void }) {
  const single = p.sizes.length === 1
  const [size, setSize] = useState(single ? p.sizes[0] : '')
  const [missing, setMissing] = useState(false)
  const [away, setAway] = useState(false)
  const sizes = useRef<HTMLFieldSetElement>(null)
  const main = useRef<HTMLButtonElement>(null)
  const others = products.filter((x) => x !== p)
  const related = [...others.filter((x) => x.category === p.category), ...others.slice(products.indexOf(p)), ...others].filter((x, i, a) => a.indexOf(x) === i).slice(0, 3)

  // The compact bar takes over once the main button has scrolled off the top. The margin
  // counts everything below the screen as visible, so a fast jump past the button still registers.
  useEffect(() => {
    if (!main.current) return
    const io = new IntersectionObserver(([e]) => setAway(!e.isIntersecting), { rootMargin: '0px 0px 100000px 0px' })
    io.observe(main.current)
    return () => io.disconnect()
  }, [])

  const add = () => {
    if (!size) {
      setMissing(true)
      sizes.current?.scrollIntoView({ block: 'center', behavior: stillMotion() ? 'instant' : 'smooth' })
      sizes.current?.querySelector('input')?.focus({ preventScroll: true })
      return
    }
    addToBag(p, size)
    onAdded(p.slug)
  }

  return (
    <div className="ground">
      <article className="product">
        <Gallery views={views(p)} name={p.name} />
        <div className="product-info">
          <p className="crumb"><Link to="/collection/">Collection</Link> / {p.scent ? <Link to="/parfums/">Fragrance</Link> : <Link to={`/collection/?category=${encodeURIComponent(p.category)}`}>{p.category}</Link>}</p>
          <h1 tabIndex={-1}>{p.name}</h1>
          <p className="price">{formatPrice(p.price)}{p.scent && <span>Eau de parfum, 100 ml</span>}</p>
          <p className="product-line">{p.line}</p>
          <p className="product-text">{p.description}</p>

          {p.scent && (
            <ul className="product-notes" aria-label="Scent notes">
              {p.materials.map((n) => <li key={n}><NotePlate note={n} />{n}</li>)}
            </ul>
          )}

          {p.colour && <p className="colour"><i style={{ background: p.colour.hex }} />{p.colour.name}</p>}

          {!single && (
            <fieldset className="sizes" ref={sizes} aria-describedby={missing ? 'size-error' : undefined}>
              <legend><span>Size (EU)</span><span>{size || 'Not chosen'}</span></legend>
              {p.sizes.map((s) => (
                <label key={s}>
                  <input type="radio" name="size" value={s} checked={size === s} onChange={() => { setSize(s); setMissing(false) }} />
                  <span>{s}</span>
                </label>
              ))}
              {missing && <p className="note error" id="size-error" role="alert">Choose a size to add this piece.</p>}
            </fieldset>
          )}

          <button className="button button-full" ref={main} onClick={add}>Add to bag</button>
          <p className="note">A fictional piece. Nothing is sold or shipped.</p>

          <div className="folds">
            {!p.scent && <details open><summary>Materials</summary><ul>{p.materials.map((m) => <li key={m}>{m}</li>)}</ul></details>}
            {p.scent && <details open><summary>Character</summary><p>{p.scent.character}. {p.scent.mood}</p></details>}
            <details><summary>{p.scent ? 'The bottle' : p.category === 'Leather goods' ? 'Dimensions' : 'Fit'}</summary><p>{p.fit}</p></details>
          </div>
        </div>
      </article>

      <section className="next" aria-labelledby="next-title">
        <div className="section-head">
          <h2 id="next-title">Also in Blue Hour</h2>
          <Link to="/collection/" className="arrow-link">See all nine pieces</Link>
        </div>
        <div className="grid">{related.map((n) => <ProductCard key={n.slug} product={n} sizes="(max-width: 700px) 46vw, 31vw" />)}</div>
      </section>

      <div className={`buy-bar ${away ? 'is-on' : ''}`} inert={!away}>
        <p><span>{p.name}</span><span>{formatPrice(p.price)}{!single && `, ${size ? `size ${size}` : 'no size yet'}`}</span></p>
        <button className="button" onClick={add}>{size ? 'Add to bag' : 'Choose size'}</button>
      </div>
    </div>
  )
}
