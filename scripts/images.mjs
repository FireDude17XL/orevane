// Turns originals in source-images/<shot>.(png|jpg|webp) into responsive WebP in
// public/images and records their sizes in src/data/images.json.
// A shot with no original gets a neutral tonal placeholder, flagged in the manifest.
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { Buffer } from 'node:buffer'
import path from 'node:path'
import sharp from 'sharp'

const root = path.resolve(import.meta.dirname, '..')
const shots = JSON.parse(await readFile(path.join(root, 'src/data/shots.json'), 'utf8'))
const files = await readdir(path.join(root, 'source-images'))
const out = path.join(root, 'public/images')
await mkdir(out, { recursive: true })

const shapes = {
  landscape: { w: 1536, h: 1024, widths: [768, 1536] },
  portrait: { w: 1024, h: 1536, widths: [480, 1024] },
  square: { w: 1024, h: 1024, widths: [480, 1024] },
}

function placeholder({ w, h }, id, i) {
  const pale = id.endsWith('-studio') || id === 'silk'
  const [a, b, c] = pale ? ['#EEF3F9', '#D3DFEC', '#B4C6DA'] : ['#142B4D', '#0C1A34', '#476A91']
  const x = w * (0.25 + (i % 4) * 0.12)
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
    <linearGradient id="l" x2="1" y2="1"><stop stop-color="${c}" stop-opacity=".75"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs>
    <rect width="${w}" height="${h}" fill="url(#g)"/>
    <path d="M${x} 0h${w * 0.16}L${x + w * 0.42} ${h}H${x + w * 0.1}z" fill="url(#l)"/>
    <path d="M0 ${h * 0.84}H${w}V${h}H0z" fill="${b}" opacity=".7"/></svg>`)
}

const manifest = {}
await Promise.all(
  Object.entries(shots).map(async ([id, shape], i) => {
    const s = shapes[shape]
    const file = files.find((f) => path.parse(f).name === id)
    const input = file ? path.join(root, 'source-images', file) : placeholder(s, id, i)
    const base = await sharp(input).resize(s.w, s.h, { fit: 'cover' }).toBuffer()
    await Promise.all(
      s.widths.map((width) =>
        sharp(base).resize(width).webp({ quality: 80, effort: 5 }).toFile(path.join(out, `${id}-${width}.webp`)),
      ),
    )
    manifest[id] = { width: s.w, height: s.h, widths: s.widths, placeholder: !file }
  }),
)
const ordered = Object.fromEntries(Object.keys(shots).map((k) => [k, manifest[k]]))
await writeFile(path.join(root, 'src/data/images.json'), JSON.stringify(ordered, null, 2) + '\n')
const missing = Object.keys(ordered).filter((k) => ordered[k].placeholder)
console.log(`${Object.keys(ordered).length} shots written. Placeholders: ${missing.join(', ') || 'none'}`)
