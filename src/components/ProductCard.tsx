import { formatPrice, late, studio, type Product } from '../data/products'
import { Link } from '../lib/router'
import { Picture } from './Picture'
import { Reveal } from './Reveal'

/** One photograph in two lights. The hour sets the mix; hover shows the opposite. */
export function ProductCard({ product: p, sizes, eager }: { product: Product; sizes: string; eager?: boolean }) {
  return (
    <Link to={`/collection/${p.slug}/`} className="card">
      <Reveal>
        <div className="card-frame">
          <Picture id={studio(p)} alt={p.alt} sizes={sizes} eager={eager} />
          <Picture id={late(p)} alt="" sizes={sizes} className="card-late" />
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
