// Builds every image on the site from the nine product photographs in source-images.
//   studio  the photograph as made
//   late    the same photograph relit for after dark
//   wide    the backdrop extended sideways to make a landscape
//   detail  a close crop
// Output: responsive WebP in public/images and sizes in src/data/images.json.
import { Buffer } from 'node:buffer'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const root = path.resolve(import.meta.dirname, '..')
const out = path.join(root, 'public/images')
const W = 1122
const H = 1402
const source = (name) => path.join(root, 'source-images', `${name}.webp`)
const raw = (img) => img.removeAlpha().raw().toBuffer({ resolveWithObject: true })
const wrap = (data, width, height) => sharp(data, { raw: { width, height, channels: 3 } })
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

/** One hard light from the upper left; everything it misses falls to midnight. */
async function relight(input) {
  const { data, info: { width: w, height: h } } = await raw(sharp(input))
  const { data: soft } = await raw(sharp(input).blur(4))
  const lum = (d, i) => (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255
  const result = Buffer.alloc(data.length)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 3
      const left = (y * w + Math.max(0, x - 5)) * 3
      const right = (y * w + Math.min(w - 1, x + 5)) * 3
      const l = lum(data, i)
      const rim = Math.max(0, lum(soft, right) - lum(soft, left)) + Math.max(0, lum(soft, left) - lum(soft, right)) * 0.4
      const beam = Math.exp(-(((x / w - 0.42 - (y / h - 0.4) * 0.34) / 0.36) ** 2)) * (1 - smooth(0.55, 1.15, y / h) * 0.6)
      const light = 0.2 + beam * 0.72
      const shine = smooth(0.42, 0.95, l) * light * 0.42
      const tint = [0.55, 0.7, 0.86]
      const cool = [0.62, 0.8, 1]
      for (let c = 0; c < 3; c++) {
        const v = (data[i + c] / 255) * 0.72 + l * 0.28
        const lit = v ** 1.22 * light * tint[c] + shine * cool[c] * 0.55 + rim * light * cool[c] * 0.35 + [0.012, 0.022, 0.052][c]
        result[i + c] = Math.min(255, Math.max(0, Math.round(lit * 255)))
      }
    }
  }
  return wrap(result, w, h).png().toBuffer()
}

/** Continues each row of plain studio backdrop outward, falling off like a lit wall. */
async function widen(input, subjectAt) {
  const { data } = await raw(sharp(input))
  const width = 2103
  const offset = Math.round((width - W) * subjectAt)
  const edge = (side) => {
    const rows = Array.from({ length: H }, (_, y) => [0, 1, 2].map((c) => {
      let sum = 0
      for (let k = 0; k < 24; k++) sum += data[(y * W + (side ? W - 1 - k : k)) * 3 + c]
      return sum / 24
    }))
    return rows.map((_, y) => [0, 1, 2].map((c) => {
      let sum = 0, n = 0
      for (let k = Math.max(0, y - 14); k <= Math.min(H - 1, y + 14); k++) { sum += rows[k][c]; n++ }
      return sum / n
    }))
  }
  const sides = [edge(0), edge(1)]
  const result = Buffer.alloc(width * H * 3)
  let seed = 7
  const noise = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 - 0.5 }
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < width; x++) {
      const sx = x - offset
      const inside = Math.min(sx, W - 1 - sx)
      const side = sx < W / 2 ? 0 : 1
      const far = Math.max(0, -inside) / width
      const keep = smooth(0, 70, inside)
      const grain = noise() * 5
      for (let c = 0; c < 3; c++) {
        const wall = sides[side][y][c] * (1 - far * 0.75) + grain
        const v = inside >= 0 ? data[(y * W + sx) * 3 + c] * keep + wall * (1 - keep) : wall
        result[(y * width + x) * 3 + c] = Math.min(255, Math.max(0, Math.round(v)))
      }
    }
  }
  return wrap(result, width, H).png().toBuffer()
}

const crop = (name, left, top, width, height) => sharp(source(name)).extract({ left, top, width, height }).png().toBuffer()

const manifest = {}
async function save(id, input) {
  const { width, height } = await sharp(input).metadata()
  const widths = width > 1500 ? [900, 1500, width] : width > 900 ? [560, width] : [width]
  await Promise.all(widths.map((w) => sharp(input).resize(w).webp({ quality: 82, effort: 5 }).toFile(path.join(out, `${id}-${w}.webp`))))
  manifest[id] = { width, height, widths }
}

await rm(out, { recursive: true, force: true })
await mkdir(out, { recursive: true })
const products = ['meridian-coat', 'still-jacket', 'nocturne-bag', 'drape-shirt', 'arc-trousers', 'veil-boot', 'cologne-blue-hour', 'cologne-glacial', 'cologne-nocturne']
await Promise.all([
  ...products.map(async (name) => {
    await Promise.all([save(`${name}-studio`, source(name)), save(`${name}-late`, await relight(source(name)))])
  }),
  widen(source('meridian-coat'), 0.92).then((i) => save('coat-wide', i)),
  widen(source('still-jacket'), 1).then((i) => save('jacket-wide', i)),
  widen(source('veil-boot'), 0.45).then(relight).then((i) => save('boot-wide', i)),
  crop('meridian-coat', 270, 30, 600, 750).then((i) => save('coat-detail', i)),
  crop('drape-shirt', 330, 250, 680, 850).then((i) => save('shirt-detail', i)),
  crop('meridian-coat', 380, 300, 420, 420).then((i) => save('wool', i)),
  crop('nocturne-bag', 270, 530, 580, 580).then((i) => save('leather', i)),
  crop('drape-shirt', 340, 560, 400, 400).then((i) => save('silk', i)),
])
await writeFile(path.join(root, 'src/data/images.json'), JSON.stringify(Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => (a < b ? -1 : 1))), null, 2) + '\n')
console.log(`${Object.keys(manifest).length} images written`)
