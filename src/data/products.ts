import type { ShotId } from './images'

export const categories = ['Outerwear', 'Tailoring', 'Leather goods', 'Ready-to-wear', 'Footwear'] as const
export type Category = (typeof categories)[number]
export type Colour = { name: string; hex: string }

export type Product = {
  slug: string
  name: string
  category: Category
  price: number
  line: string
  description: string
  materials: string[]
  fit: string
  colours: Colour[]
  sizes: string[]
  studio: ShotId
  look: ShotId
  studioAlt: string
  lookAlt: string
}

const midnight = { name: 'Midnight', hex: '#101B36' }
const ocean = { name: 'Deep ocean', hex: '#142B4D' }
const slate = { name: 'Slate', hex: '#476A91' }
const frost = { name: 'Frost', hex: '#EEF3F9' }

const clothing = ['34', '36', '38', '40', '42', '44']

/** The first colour is the one photographed. */
export const products: Product[] = [
  {
    slug: 'meridian-coat', name: 'The Meridian Coat', category: 'Outerwear', price: 2890,
    line: 'One seam, shoulder to floor.',
    description: 'A floor-length coat drawn around a single vertical seam. The collar stands by itself, the shoulder is squared, and the front closes with nothing showing.',
    materials: ['Double-faced wool, bonded by hand at the edge', 'Cupro half-lining', 'Concealed magnetic closure'],
    fit: 'Long and columnar, with room for tailoring beneath. Take your usual size.',
    colours: [midnight, slate], sizes: clothing, studio: 'meridian-studio', look: 'meridian-look',
    studioAlt: 'Floor-length midnight navy wool coat with a sharp stand collar, on a frost background',
    lookAlt: 'Model in the Meridian Coat, turned away beside a concrete pillar',
  },
  {
    slug: 'still-jacket', name: 'The Still Jacket', category: 'Tailoring', price: 1950,
    line: 'Tailoring at the moment before movement.',
    description: 'A narrow single-breasted jacket with a hard peak lapel and a drawn-in waist. One silver bar takes the place of a button.',
    materials: ['Compact wool twill', 'Full canvas construction', 'Brushed silver-tone bar closure'],
    fit: 'Close through the waist, straight at the hip. Size up to wear it over knitwear.',
    colours: [midnight, frost], sizes: clothing, studio: 'still-studio', look: 'still-look',
    studioAlt: 'Midnight navy tailored jacket with peak lapels and a single silver bar closure',
    lookAlt: 'Close view of the Still Jacket, a hand resting near its silver closure',
  },
  {
    slug: 'nocturne-bag', name: 'The Nocturne Bag', category: 'Leather goods', price: 1480,
    line: 'A small building, carried by hand.',
    description: 'Five planes of smooth leather meet at folded edges, so the bag holds its shape whether full or empty. The clasp is a plain silver V.',
    materials: ['Smooth structured calf leather', 'Suede interior with one pocket', 'Brushed silver-tone clasp and feet'],
    fit: '26 cm wide, 24 cm high, 12 cm deep.',
    colours: [ocean, midnight], sizes: ['One size'], studio: 'nocturne-studio', look: 'nocturne-look',
    studioAlt: 'Structured deep blue leather top-handle bag with a V-shaped silver clasp',
    lookAlt: 'The Nocturne Bag on a rough stone block, crossed by a blade of cold light',
  },
  {
    slug: 'drape-shirt', name: 'The Drape Shirt', category: 'Ready-to-wear', price: 590,
    line: 'Silk, allowed to fall.',
    description: 'A panel of heavy silk falls from one shoulder and settles where it likes. The other half is a plain, exact shirt.',
    materials: ['Heavy silk crêpe', 'Concealed placket', 'Extended cuff with covered fastening'],
    fit: 'Relaxed through the body. Take your usual size.',
    colours: [frost, slate], sizes: clothing, studio: 'drape-studio', look: 'drape-look',
    studioAlt: 'Frost-white silk shirt with an asymmetric panel draped from one shoulder',
    lookAlt: 'Model in the Drape Shirt in profile, the silk caught in movement',
  },
  {
    slug: 'arc-trousers', name: 'The Arc Trousers', category: 'Ready-to-wear', price: 760,
    line: 'A straight crease on a curved leg.',
    description: 'The leg leaves the hip, bows outward and returns at the hem. A pressed crease runs straight through the curve and makes it visible.',
    materials: ['Dry-handle wool gabardine', 'Shaped inner waistband', 'Side fastening'],
    fit: 'High waist, full leg, tapered hem that sits at the ankle.',
    colours: [slate, midnight], sizes: clothing, studio: 'arc-studio', look: 'arc-look',
    studioAlt: 'High-waisted slate blue wool trousers with a wide curved leg and sharp crease',
    lookAlt: 'The Arc Trousers walking on concrete steps, side light tracing the leg',
  },
  {
    slug: 'veil-boot', name: 'The Veil Boot', category: 'Footwear', price: 980,
    line: 'A fold of leather, a line of silver.',
    description: 'A single fold crosses the front of the boot and hides the way in. The heel is cut like a block of stone and edged in silver.',
    materials: ['Smooth calf leather, leather lined', 'Leather sole', '65 mm sculpted heel with silver-tone edge'],
    fit: 'True to size, with a narrow ankle.',
    colours: [midnight, ocean], sizes: ['36', '37', '38', '39', '40', '41'], studio: 'veil-studio', look: 'veil-look',
    studioAlt: 'Pair of midnight leather ankle boots with a folded front and silver-edged heel',
    lookAlt: 'The Veil Boot on a wet stone step beneath the hem of a navy coat',
  },
]

export const findProduct = (slug: string) => products.find((p) => p.slug === slug)
export const formatPrice = (n: number) => `$${n.toLocaleString('en-US')}`
