import { useEffect, useState } from 'react'
import { bagCount, useBag } from '../lib/bag'
import { Link, useLocation } from '../lib/router'
import { Dialog } from './Dialog'
import { Emblem, Wordmark } from './Logo'

export function Header({ onBag }: { onBag: () => void }) {
  const { path } = useLocation()
  const [menu, setMenu] = useState(false)
  const [atTop, setAtTop] = useState(true)
  const count = bagCount(useBag())
  const overImage = path === '/' || path === '/maison/' || path === '/lookbook/' || path === '/parfums/'

  useEffect(() => {
    const on = () => setAtTop(window.scrollY < window.innerHeight * 0.6)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [path])

  const here = (to: string) => (path.startsWith(to) ? 'page' : undefined)
  const bagLabel = `Bag, ${count} ${count === 1 ? 'piece' : 'pieces'}`
  const close = () => setMenu(false)
  return (
    <header className={`site-header ${overImage && atTop ? 'is-clear' : ''}`}>
      <a className="skip" href="#main">Skip to content</a>
      <button className="text-button menu-button" aria-haspopup="dialog" onClick={() => setMenu(true)}>Menu</button>
      <Link to="/" className="brand" aria-label="OREVANE, home">
        <Emblem className="brand-emblem" />
        <Wordmark className="brand-word" />
      </Link>
      <nav className="site-nav" aria-label="Main">
        <Link to="/collection/" aria-current={here('/collection/')}>Collection</Link>
        <Link to="/parfums/" aria-current={here('/parfums/')}>Fragrance</Link>
        <Link to="/lookbook/" aria-current={here('/lookbook/')}>Lookbook</Link>
        <Link to="/maison/" aria-current={here('/maison/')}>Maison</Link>
      </nav>
      <button className="text-button bag-button" aria-haspopup="dialog" aria-label={bagLabel} onClick={onBag}>Bag{count > 0 && <span className="bag-count">{count}</span>}</button>

      <Dialog open={menu} onClose={close} label="Menu" className="menu">
        <header className="drawer-head">
          <Emblem className="brand-emblem" />
          <button className="text-button" onClick={close}>Close</button>
        </header>
        <nav className="menu-links" aria-label="Mobile">
          <Link to="/collection/" onClick={close}>Collection</Link>
          <Link to="/parfums/" onClick={close}>Fragrance</Link>
          <Link to="/lookbook/" onClick={close}>Lookbook</Link>
          <Link to="/maison/" onClick={close}>Maison</Link>
          <button onClick={() => { close(); onBag() }}>Bag{count > 0 && ` (${count})`}</button>
        </nav>
        <p className="menu-tag">Silence has presence.</p>
      </Dialog>
    </header>
  )
}
