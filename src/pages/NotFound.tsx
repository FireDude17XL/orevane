import { Emblem } from '../components/Logo'
import { Link } from '../lib/router'

export function NotFound() {
  return (
    <section className="not-found ground">
      <Emblem />
      <h1 tabIndex={-1}>This room is empty</h1>
      <p>The page you asked for does not exist, or has moved.</p>
      <Link to="/collection/" className="button">View the collection</Link>
    </section>
  )
}
