import { useRef, useState } from 'react'
import { Picture } from '../components/Picture'
import { ProductCard } from '../components/ProductCard'
import { formatPrice, products, type Product } from '../data/products'
import { addToBag } from '../lib/bag'
import { Link } from '../lib/router'

export function ProductPage({ product: p, onAdded }: { product: Product; onAdded: () => void }) {
  const [colour, setColour] = useState(p.colours[0]?.name ?? '')
  const [size, setSize] = useState(p.sizes.length === 1 ? p.sizes[0] : '')
  const [missing, setMissing] = useState(false)
  const sizeRef = useRef<HTMLFieldSetElement>(null)
  const at = products.indexOf(p)
  const next = [1, 2, 3].map((n) => products[(at + n) % products.length])

  const add = () => {
    if (!size) {
      setMissing(true)
      sizeRef.current?.querySelector('input')?.focus()
      return
    }
    addToBag({ slug: p.slug, colour, size })
    onAdded()
  }

  return (
    <div className="ground">
      <article className="product">
        <div className="product-images">
          <Picture id={p.studio} alt={p.alt} sizes="(max-width: 900px) 100vw, 58vw" eager />
          <Picture id={p.late} alt={`${p.name} after dark`} sizes="(max-width: 1000px) 88vw, 58vw" />
          {p.detail && <Picture id={p.detail} alt={p.detailAlt ?? ''} sizes="(max-width: 1000px) 88vw, 58vw" />}
        </div>
        <div className="product-info">
          <div className="product-sticky">
            <p className="crumb"><Link to="/collection/">Collection</Link> / <Link to={`/collection/?category=${encodeURIComponent(p.category)}`}>{p.category}</Link></p>
            <h1 tabIndex={-1}>{p.name}</h1>
            <p className="price">{formatPrice(p.price)}</p>
            <p className="product-text">{p.description}</p>

            {p.colours.length > 0 && <fieldset className="colours">
              <legend>Color: {colour}</legend>
              {p.colours.map((c) => (
                <label key={c.name} title={c.name}>
                  <input type="radio" name="colour" value={c.name} checked={colour === c.name} onChange={() => setColour(c.name)} />
                  <span style={{ background: c.hex }} /><b className="visually-hidden">{c.name}</b>
                </label>
              ))}
              {colour !== p.colours[0].name && <p className="note" role="status">Photographed in {p.colours[0].name}.</p>}
            </fieldset>}

            {p.sizes.length > 1 ? (
              <fieldset className="sizes" ref={sizeRef} aria-describedby={missing ? 'size-error' : undefined}>
                <legend>Size (EU)</legend>
                {p.sizes.map((s) => (
                  <label key={s}>
                    <input type="radio" name="size" value={s} checked={size === s} onChange={() => { setSize(s); setMissing(false) }} />
                    <span>{s}</span>
                  </label>
                ))}
                {missing && <p className="note error" id="size-error" role="alert">Choose a size to add this piece.</p>}
              </fieldset>
            ) : <p className="one-size">{p.sizes[0]}</p>}

            <button className="button button-full" onClick={add}>Add to bag</button>
            <p className="note">A fictional piece. Nothing is sold or shipped.</p>

            <details open>
              <summary>{p.category === 'Fragrance' ? 'Notes' : 'Materials'}</summary>
              <ul>{p.materials.map((m) => <li key={m}>{m}</li>)}</ul>
            </details>
            <details>
              <summary>{p.category === 'Leather goods' ? 'Dimensions' : p.category === 'Fragrance' ? 'The bottle' : 'Fit'}</summary>
              <p>{p.fit}</p>
            </details>
          </div>
        </div>
      </article>
      <section className="next" aria-labelledby="next-title">
        <div className="section-head">
          <h2 id="next-title">Also in Blue Hour</h2>
          <Link to="/collection/" className="arrow-link">See all nine pieces</Link>
        </div>
        <div className="grid grid-3">
          {next.map((n) => <ProductCard key={n.slug} product={n} sizes="(max-width: 700px) 46vw, 31vw" />)}
        </div>
      </section>
    </div>
  )
}
