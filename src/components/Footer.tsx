import { categories } from '../data/products'
import { Link } from '../lib/router'
import { Emblem, Wordmark } from './Logo'

export function Footer({ onBag }: { onBag: () => void }) {
  return (
    <footer className="site-footer night">
      <div className="footer-top">
        <Emblem className="footer-emblem" />
        <nav aria-label="Collection">
          <h2>Collection</h2>
          <ul>
            <li><Link to="/collection/">All pieces</Link></li>
            {categories.map((c) => (
              <li key={c}><Link to={`/collection/?category=${encodeURIComponent(c)}`} onClick={() => window.scrollTo({ top: 0 })}>{c}</Link></li>
            ))}
          </ul>
        </nav>
        <nav aria-label="House">
          <h2>House</h2>
          <ul>
            <li><Link to="/parfums/">Parfums</Link></li>
            <li><Link to="/maison/">Maison</Link></li>
            <li><Link to="/lookbook/">Lookbook</Link></li>
            <li><button className="text-button" onClick={onBag}>Your bag</button></li>
          </ul>
        </nav>
        <div className="disclosure">
          <h2>A concept project</h2>
          <p>OREVANE is a fictional fashion house made for a design challenge. The pieces, prices and story are invented. Nothing here is for sale, and no order, payment or personal data is taken.</p>
        </div>
      </div>
      <Wordmark className="footer-word" title="OREVANE" />
    </footer>
  )
}
