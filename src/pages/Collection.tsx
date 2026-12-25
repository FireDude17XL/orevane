import { HourControl } from '../components/HourControl'
import { ProductCard } from '../components/ProductCard'
import { categories, products, type Category } from '../data/products'
import { navigate, useLocation } from '../lib/router'

export function Collection() {
  const asked = useLocation().query.get('category')
  const active = categories.includes(asked as Category) ? (asked as Category) : null
  const shown = active ? products.filter((p) => p.category === active) : products
  const choose = (c: Category | null) => navigate(c ? `/collection/?category=${encodeURIComponent(c)}` : '/collection/', { replace: true })
  return (
    <div className="collection ground">
      <header className="collection-head">
        <h1 tabIndex={-1}>Blue Hour</h1>
        <p>Collection No. 01. Move the hour to see each piece in the studio by day, and worn after dark.</p>
        <HourControl />
      </header>
      <div className="filters" role="group" aria-label="Filter by category">
        {[null, ...categories].map((c) => (
          <button key={c ?? 'all'} aria-pressed={active === c} onClick={() => choose(c)}>
            {c ?? 'All'} <span>{c ? products.filter((p) => p.category === c).length : products.length}</span>
          </button>
        ))}
      </div>
      <p className="visually-hidden" role="status">{shown.length} {shown.length === 1 ? 'piece' : 'pieces'} shown</p>
      <div className={`grid grid-${Math.min(shown.length, 3)}`}>
        {shown.map((p, i) => <ProductCard key={p.slug} product={p} sizes="(max-width: 700px) 46vw, 31vw" eager={i < 3} />)}
      </div>
    </div>
  )
}
