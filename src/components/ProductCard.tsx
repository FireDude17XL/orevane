import { formatPrice, type Product } from '../data/products'
import { isLate, useHour } from '../lib/hour'
import { Link } from '../lib/router'
import { Picture } from './Picture'
import { Reveal } from './Reveal'

/** Two photographs of one piece: studio by day, worn after dark. Hover shows the other. */
export function ProductCard({ product: p, sizes, eager }: { product: Product; sizes: string; eager?: boolean }) {
  const late = isLate(useHour())
  return (
    <Link to={`/collection/${p.slug}/`} className="card">
      <Reveal>
        <div className={`card-frame ${late ? 'is-late' : ''}`}>
          <Picture id={p.studio} alt={p.studioAlt} sizes={sizes} eager={eager} />
          <Picture id={p.look} alt="" sizes={sizes} className="card-look" />
        </div>
      </Reveal>
      <div className="card-text">
        <h3>{p.name}</h3>
        <p>{formatPrice(p.price)}</p>
        <p className="card-line">{p.category}</p>
      </div>
    </Link>
  )
}
