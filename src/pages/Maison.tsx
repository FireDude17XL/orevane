import { Picture } from '../components/Picture'
import { Reveal } from '../components/Reveal'
import { campaign, type ShotId } from '../data/images'
import { Link } from '../lib/router'

const materials: { shot: ShotId; name: string; text: string; alt: string }[] = [
  { shot: 'wool', name: 'Wool', text: 'Double-faced and brushed, with enough weight to keep a lapel exactly where it was put.', alt: 'Close view of midnight navy wool and the edge of a lapel' },
  { shot: 'leather', name: 'Leather and silver', text: 'Grained calf, stitched once along the edge. Metal appears only where something must open.', alt: 'Close view of deep blue leather and a round silver V clasp' },
  { shot: 'silk', name: 'Silk', text: 'Heavy enough to fall straight, and pale enough to take the color of the evening.', alt: 'Close view of frost-white silk in deep folds' },
]

export function Maison() {
  return (
    <>
      <section className="maison-hero night" aria-labelledby="maison-title">
        <Picture id={campaign('maison') ?? 'jacket-wide'} alt="The Still Jacket suspended against a bare blue-grey wall" sizes="100vw" eager />
        <h1 id="maison-title" tabIndex={-1}>A house for the quiet part of the day</h1>
      </section>

      <section className="maison-story ground">
        <p className="lead">There is an hour, after the sun has gone and before the dark arrives, when color drains away and shape is all that is left.</p>
        <div className="columns">
          <p>OREVANE designs for that hour. We draw a coat the way one might draw a doorway: by deciding where the light should stop. The shoulder is an edge. The seam is a shadow. If a detail does neither, it goes.</p>
          <p>Our first collection, Blue Hour, is six pieces to wear and three scents. Each has one idea, stated once. We photograph the clothes empty, because a good silhouette should not need anyone to explain it.</p>
        </div>
      </section>

      <section className="materials ground" aria-labelledby="materials-title">
        <h2 id="materials-title">What it is made of</h2>
        <div className="materials-grid">
          {materials.map((m) => (
            <figure key={m.shot}>
              <Reveal><Picture id={m.shot} alt={m.alt} sizes="(max-width: 700px) 92vw, 40vw" /></Reveal>
              <figcaption><h3>{m.name}</h3><p>{m.text}</p></figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="maison-end night" aria-labelledby="end-title">
        <Reveal className="maison-end-image"><Picture id={campaign('look-coat') ?? 'meridian-coat-late'} alt="The Meridian Coat after dark, its outline picked out in blue light" sizes="(max-width: 900px) 100vw, 42vw" /></Reveal>
        <div>
          <h2 id="end-title">Seen best as the light goes</h2>
          <p>Nine frames, from five o’clock to six.</p>
          <p className="actions"><Link to="/lookbook/" className="button">Open the lookbook</Link><Link to="/collection/" className="arrow-link">View the collection</Link></p>
        </div>
      </section>
    </>
  )
}
