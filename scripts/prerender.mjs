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
const images = JSON.parse(await readFile(path.join(root, 'src/data/images.json'), 'utf8'))
const source = await readFile(path.join(root, 'src/data/products.ts'), 'utf8')
const products = [...source.matchAll(/slug: '([^']+)', name: '([^']+)'[\s\S]*?line: '([^']+)'/g)]
if (products.length !== 9) throw new Error(`Expected 9 products, found ${products.length}`)

const routes = [
  ['', 'OREVANE | Silence has presence', null, images['campaign-hero'] ? 'campaign-hero' : 'coat-wide', images['campaign-hero-tall'] ? 'campaign-hero-tall' : null],
  ['collection', 'Blue Hour collection | OREVANE', 'Tailoring, leather goods and fragrance. A fictional luxury fashion concept.'],
  ['parfums', 'Parfums | OREVANE', 'Glacial, Blue Hour and Nocturne. Three fictional scents that follow the light from five o’clock to six.', images['campaign-parfums'] ? 'campaign-parfums' : null],
  ['maison', 'Maison | OREVANE', 'A fictional house designing for the hour between daylight and darkness.', images['campaign-maison'] ? 'campaign-maison' : 'jacket-wide'],
  ['lookbook', 'Lookbook | OREVANE', 'Blue Hour in nine frames, from five o’clock to six.'],
  ...products.map(([, slug, name, line]) => [`collection/${slug}`, `${name} | OREVANE`, `${line} A fictional piece from OREVANE No. 01, Blue Hour.`]),
]
const preloadTag = (id, media) => {
  const { width, widths } = images[id]
  const url = (w) => `${base}images/${id}-${w}.webp`
  return `<link rel="preload" as="image" type="image/webp" href="${url(width)}" imagesrcset="${widths.map((w) => `${url(w)} ${w}w`).join(', ')}" imagesizes="100vw" fetchpriority="high"${media ? ` media="${media}"` : ''} />`
}
const page = (title, description, preload, tall) => {
  let out = html.replace(/<title>.*?<\/title>/, `<title>${title}</title>`)
  if (description) out = out.replace(/(name="description" content=")[^"]*/, `$1${description}`)
  const links = !preload ? '' : tall ? preloadTag(preload, '(min-aspect-ratio: 4/5)') + preloadTag(tall, '(max-aspect-ratio: 4/5)') : preloadTag(preload)
  return out.replace('<!--head-->', fonts + links)
}
await Promise.all(routes.map(async ([route, title, description, preload, tall]) => {
  const dir = path.join(dist, route)
  await mkdir(dir, { recursive: true })
  await writeFile(path.join(dir, 'index.html'), page(title, description, preload, tall))
}))
await writeFile(path.join(dist, '404.html'), page('Page not found | OREVANE'))
console.log(`${routes.length} routes and 404.html written`)
