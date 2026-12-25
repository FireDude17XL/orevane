import { useEffect, useRef, useState } from 'react'
import { Bag } from './components/Bag'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { findProduct } from './data/products'
import { useLocation } from './lib/router'
import { Collection } from './pages/Collection'
import { Home } from './pages/Home'
import { Lookbook } from './pages/Lookbook'
import { Maison } from './pages/Maison'
import { NotFound } from './pages/NotFound'
import { ProductPage } from './pages/ProductPage'

export function App() {
  const { path } = useLocation()
  const [bag, setBag] = useState(false)
  const openBag = () => setBag(true)
  const first = useRef(true)
  const product = findProduct(path.match(/^\/collection\/([^/]+)\/$/)?.[1] ?? '')

  const titles: Record<string, string> = { '/': 'OREVANE | Silence has presence', '/collection/': 'Blue Hour collection | OREVANE', '/maison/': 'Maison | OREVANE', '/lookbook/': 'Lookbook | OREVANE' }
  const title = product ? `${product.name} | OREVANE` : (titles[path] ?? 'Page not found | OREVANE')

  useEffect(() => { document.title = title }, [title])
  useEffect(() => {
    // Move focus to the new page's heading so keyboard and screen-reader users land there.
    if (first.current) first.current = false
    else document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true })
  }, [path])

  return (
    <>
      <Header onBag={openBag} />
      <main id="main" tabIndex={-1}>
        {path === '/' ? <Home />
          : path === '/collection/' ? <Collection />
          : path === '/lookbook/' ? <Lookbook />
          : path === '/maison/' ? <Maison />
          : product ? <ProductPage key={product.slug} product={product} onAdded={openBag} />
          : <NotFound />}
      </main>
      <Footer onBag={openBag} />
      <Bag open={bag} onClose={() => setBag(false)} />
    </>
  )
}
