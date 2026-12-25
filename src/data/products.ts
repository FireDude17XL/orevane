import type { ShotId } from './images'

export const categories = ['Outerwear', 'Tailoring', 'Leather goods', 'Ready-to-wear', 'Footwear', 'Fragrance'] as const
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
  /** The first color is the one photographed. Empty when there is nothing to choose. */
  colours: Colour[]
  sizes: string[]
  studio: ShotId
  late: ShotId
  detail?: ShotId
  alt: string
  detailAlt?: string
}

const midnight = { name: 'Midnight', hex: '#151d38' }
const ocean = { name: 'Deep ocean', hex: '#15415e' }
const slate = { name: 'Slate', hex: '#333f58' }
const frost = { name: 'Frost', hex: '#eef3f9' }

const clothing = ['34', '36', '38', '40', '42', '44']

export const products: Product[] = [
  {
    slug: 'meridian-coat', name: 'The Meridian Coat', category: 'Outerwear', price: 2890,
    line: 'One line, shoulder to floor.',
    description: 'A floor-length coat closed by a single diagonal. The shoulder is squared, the lapel is cut wide, and the front wraps shut with no button in sight.',
    materials: ['Double-faced wool with a brushed surface', 'Satin half-lining', 'Concealed closure'],
    fit: 'Long and columnar, with room for tailoring beneath. Take your usual size.',
    colours: [midnight, slate], sizes: clothing, studio: 'meridian-coat-studio', late: 'meridian-coat-late', detail: 'coat-detail',
    alt: 'Floor-length midnight navy wool coat with squared shoulders, wide peak lapels and a concealed wrap front',
    detailAlt: 'Close view of the coat’s collar, lapels and diagonal front edge',
  },
  {
    slug: 'still-jacket', name: 'The Still Jacket', category: 'Tailoring', price: 1950,
    line: 'Tailoring at the moment before movement.',
    description: 'A cropped jacket that crosses the body and ends in a point. The lapels run almost to the waist, where one polished button holds everything in place.',
    materials: ['Compact wool twill', 'Full canvas construction', 'Single polished metal button'],
    fit: 'Close through the waist and cropped above the hip. Size up to wear it over knitwear.',
    colours: [midnight, frost], sizes: clothing, studio: 'still-jacket-studio', late: 'still-jacket-late',
    alt: 'Cropped midnight navy jacket with sweeping peak lapels, one metal button and an angled hem',
  },
  {
    slug: 'nocturne-bag', name: 'The Nocturne Bag', category: 'Leather goods', price: 1480,
    line: 'A small building, carried by hand.',
    description: 'A structured bag that keeps its shape whether full or empty. The handle rises from two silver mounts like a bridge, and the clasp carries the house V.',
    materials: ['Smooth structured calf leather', 'Suede interior with one pocket', 'Brushed silver-tone mounts, clasp and feet'],
    fit: '28 cm wide, 20 cm high, 11 cm deep.',
    colours: [ocean, midnight], sizes: ['One size'], studio: 'nocturne-bag-studio', late: 'nocturne-bag-late', detail: 'leather',
    alt: 'Structured deep blue leather bag with an arched top handle, silver mounts and a round V clasp',
    detailAlt: 'Close view of the bag’s grained blue leather and round silver V clasp',
  },
  {
    slug: 'drape-shirt', name: 'The Drape Shirt', category: 'Ready-to-wear', price: 590,
    line: 'Silk, allowed to fall.',
    description: 'A panel of heavy silk falls from one shoulder, crosses the body and trails past the hem. The other half is a plain, exact shirt.',
    materials: ['Heavy silk satin', 'Concealed placket', 'Gathered sleeve with an extended cuff'],
    fit: 'Relaxed through the body and long at one side. Take your usual size.',
    colours: [frost, slate], sizes: clothing, studio: 'drape-shirt-studio', late: 'drape-shirt-late', detail: 'shirt-detail',
    alt: 'Frost-white silk shirt with a panel draped from one shoulder to an asymmetric hem',
    detailAlt: 'Close view of the shirt’s draped silk panel and gathered sleeve',
  },
  {
    slug: 'arc-trousers', name: 'The Arc Trousers', category: 'Ready-to-wear', price: 760,
    line: 'A straight crease through a full leg.',
    description: 'The waist sits high and the leg opens from the hip to the floor. A pressed crease runs the whole way down and keeps the volume in order.',
    materials: ['Dry-handle wool gabardine', 'Front pleats, pressed crease', 'Silver-tone waist fastening'],
    fit: 'High waist and a full leg that covers the shoe.',
    colours: [slate, midnight], sizes: clothing, studio: 'arc-trousers-studio', late: 'arc-trousers-late',
    alt: 'High-waisted slate wool trousers with a very wide leg, pressed creases and a small silver fastening',
  },
  {
    slug: 'veil-boot', name: 'The Veil Boot', category: 'Footwear', price: 980,
    line: 'One strap, one buckle, a long shine.',
    description: 'A low ankle boot cut from few pieces, so the leather can carry the light. A single strap wraps the ankle and meets a plain silver buckle.',
    materials: ['Polished calf leather, leather lined', 'Leather sole and stacked heel', 'Silver-tone buckle'],
    fit: 'True to size, with a narrow ankle and a low heel.',
    colours: [midnight, ocean], sizes: ['36', '37', '38', '39', '40', '41'], studio: 'veil-boot-studio', late: 'veil-boot-late',
    alt: 'Pair of polished midnight leather ankle boots with a wrapped strap and silver buckle',
  },
  {
    slug: 'cologne-glacial', name: 'Glacial', category: 'Fragrance', price: 185,
    line: 'Cold air before the light goes.',
    description: 'The first scent of the evening, sharp and clear, like a window opened onto snow.',
    materials: ['Juniper', 'Mint', 'White musk'],
    fit: 'Eau de parfum, 100 ml. Frosted glass with a brushed silver cap.',
    colours: [], sizes: ['100 ml'], studio: 'cologne-glacial-studio', late: 'cologne-glacial-late',
    alt: 'Pale ice-blue Glacial perfume bottle with a brushed silver cap',
  },
  {
    slug: 'cologne-blue-hour', name: 'Blue Hour', category: 'Fragrance', price: 195,
    line: 'Salt and cedar at half past five.',
    description: 'Bright at first, then mineral, then warm wood. It changes at about the speed the sky does.',
    materials: ['Bergamot', 'Sea salt', 'Cedar'],
    fit: 'Eau de parfum, 100 ml. Deep blue glass with a brushed silver cap.',
    colours: [], sizes: ['100 ml'], studio: 'cologne-blue-hour-studio', late: 'cologne-blue-hour-late',
    alt: 'Deep blue Blue Hour perfume bottle on a slab of dark stone',
  },
  {
    slug: 'cologne-nocturne', name: 'Nocturne', category: 'Fragrance', price: 225,
    line: 'What stays once it is dark.',
    description: 'The deepest of the three. Resin and earth, with the leather of the Nocturne Bag underneath.',
    materials: ['Black amber', 'Vetiver', 'Leather'],
    fit: 'Eau de parfum, 100 ml. Smoked blue-black glass with a brushed silver cap.',
    colours: [], sizes: ['100 ml'], studio: 'cologne-nocturne-studio', late: 'cologne-nocturne-late',
    alt: 'Blue-black Nocturne perfume bottle on dark stone in low light',
  },
]

export const findProduct = (slug: string) => products.find((p) => p.slug === slug)
export const formatPrice = (n: number) => `$${n.toLocaleString('en-US')}`
