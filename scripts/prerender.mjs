// GitHub Pages has no rewrites, so every route gets its own index.html with the
// right title and description. Direct visits return 200; anything else gets 404.html.
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const dist = path.join(root, 'dist')
const html = await readFile(path.join(dist, 'index.html'), 'utf8')
const base = process.env.BASE_PATH ?? '/orevane/'
const assets = await readdir(path.join(dist, 'assets'))
const fonts = ['bodoni-moda-latin-opsz-normal', 'jost-latin-wght-normal'].map((name) => {
  const file = assets.find((f) => f.startsWith(name))
  if (!file) throw new Error(`Font ${name} is missing from the build`)
  return `<link rel="preload" as="font" type="font/woff2" href="${base}assets/${file}" crossorigin />`
}).join('')
const source = await readFile(path.join(root, 'src/data/products.ts'), 'utf8')
const products = [...source.matchAll(/slug: '([^']+)', name: '([^']+)'[\s\S]*?line: '([^']+)'/g)]
if (products.length !== 9) throw new Error(`Expected 9 products, found ${products.length}`)

const routes = [
  ['', 'OREVANE | Silence has presence', null, 'coat-wide'],
  ['collection', 'Blue Hour collection | OREVANE', 'Tailoring, leather goods and fragrance. A fictional luxury fashion concept.'],
  ['maison', 'Maison | OREVANE', 'A fictional house designing for the hour between daylight and darkness.', 'jacket-wide'],
  ['lookbook', 'Lookbook | OREVANE', 'Blue Hour in nine frames, from five o’clock to six.'],
  ...products.map(([, slug, name, line]) => [`collection/${slug}`, `${name} | OREVANE`, `${line} A fictional piece from OREVANE No. 01, Blue Hour.`]),
]
const page = (title, description, preload) => {
  let out = html.replace(/<title>.*?<\/title>/, `<title>${title}</title>`)
  if (description) out = out.replace(/(name="description" content=")[^"]*/, `$1${description}`)
  const link = preload ? `<link rel="preload" as="image" type="image/webp" href="${base}images/${preload}-2103.webp" imagesrcset="${[900, 1500, 2103].map((w) => `${base}images/${preload}-${w}.webp ${w}w`).join(', ')}" imagesizes="100vw" fetchpriority="high" />` : ''
  return out.replace('<!--head-->', fonts + link)
}
await Promise.all(routes.map(async ([route, title, description, preload]) => {
  const dir = path.join(dist, route)
  await mkdir(dir, { recursive: true })
  await writeFile(path.join(dir, 'index.html'), page(title, description, preload))
}))
await writeFile(path.join(dist, '404.html'), page('Page not found | OREVANE'))
console.log(`${routes.length} routes and 404.html written`)
