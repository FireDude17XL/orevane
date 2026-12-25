// Builds every image on the site from the nine product photographs in source-images.
//   studio  the photograph as made
//   late    the same photograph relit for after dark
//   wide    the backdrop extended sideways to make a landscape
//   square  the backdrop extended to a square
//   detail  a close crop of the photograph
// Output: responsive WebP in public/images and sizes in src/data/images.json.
import { Buffer } from 'node:buffer'
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises'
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

/**
 * After dark. Exposure drops and the light turns blue, but cloth keeps its texture:
 * shadows are lifted, fine detail is raised, and dark edges beside the lit wall catch a rim light.
 */
async function relight(input, glass = false) {
  const { data, info: { width: w, height: h } } = await raw(sharp(input))
  const [{ data: near }, { data: far }] = await Promise.all([raw(sharp(input).blur(3)), raw(sharp(input).blur(16))])
  const lum = (d, i) => (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255
  const result = Buffer.alloc(data.length)
  const tint = [0.62, 0.8, 1.06]
  const rimColor = [0.55, 0.78, 1]
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 3
      const l = lum(data, i)
      const n = lum(near, i)
      const f = lum(far, i)
      const west = lum(near, (y * w + Math.max(0, x - 9)) * 3)
      const east = lum(near, (y * w + Math.min(w - 1, x + 9)) * 3)
      const cloth = glass ? 0 : 1 - smooth(0.16, 0.34, l)
      const beam = Math.exp(-(((x / w - 0.4 - (y / h - 0.4) * 0.3) / 0.4) ** 2)) * (1 - smooth(0.6, 1.2, y / h) * 0.5)
      const light = 0.5 + beam * 0.55
      const detail = Math.max(-0.025, Math.min(0.05, l - n)) * 1.2
      const base = glass ? l ** 1.2 * 0.82 : l ** 1.5 * 0.95 * (1 - cloth) + (l ** 0.62 * 0.52 + detail) * cloth
      const side = 0.35 + 0.65 * smooth(0.02, 0.16, west - east)
      const rim = smooth(0.03, 0.17, f - l) * cloth * side * 0.3
      for (let c = 0; c < 3; c++) {
        const hue = l > 0.01 ? data[i + c] / 255 / l : 1
        const lit = base * (0.45 + 0.55 * Math.min(1.8, hue)) * tint[c] * light + rim * rimColor[c] * light + [0.004, 0.012, 0.034][c]
        result[i + c] = Math.min(255, Math.max(0, Math.round(lit * 255)))
      }
    }
  }
  return wrap(result, w, h).png().toBuffer()
}

/** Continues each row of plain studio backdrop outward, falling off like a lit wall. */
async function widen(input, subjectAt, width = 2103) {
  const { data } = await raw(sharp(input))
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

/** For photographs standing on stone, where averaging a row would smear the texture. */
async function mirror(input, width) {
  const side = (width - W) / 2
  return sharp(input).extend({ left: side, right: side, extendWith: 'mirror' }).png().toBuffer()
}

/** A close crop, enlarged once here with a good filter instead of by the browser. */
const crop = (name, left, top, width, height) =>
  sharp(source(name)).extract({ left, top, width, height }).resize(Math.round(width * 1.8), null, { kernel: 'lanczos3' }).sharpen({ sigma: 1.1, m1: 0.4, m2: 1.4 }).png().toBuffer()

const manifest = {}
async function save(id, input) {
  const { width, height } = await sharp(input).metadata()
  const widths = width > 1300 ? [560, 900, 1400, width] : width > 900 ? [560, width] : [420, width]
  const unique = [...new Set(widths.filter((w) => w <= width))]
  await Promise.all(unique.map((w) => sharp(input).resize(w).webp({ quality: 82, effort: 5 }).toFile(path.join(out, `${id}-${w}.webp`))))
  manifest[id] = { width, height, widths: unique }
}

await rm(out, { recursive: true, force: true })
await mkdir(out, { recursive: true })
const products = ['meridian-coat', 'still-jacket', 'nocturne-bag', 'drape-shirt', 'arc-trousers', 'veil-boot', 'cologne-blue-hour', 'cologne-glacial', 'cologne-nocturne']
const details = {
  'meridian-coat': [270, 30, 600, 750], 'still-jacket': [470, 480, 440, 550], 'nocturne-bag': [330, 560, 460, 575],
  'drape-shirt': [330, 300, 600, 750], 'arc-trousers': [360, 20, 410, 512], 'veil-boot': [100, 420, 460, 575],
  'cologne-blue-hour': [310, 130, 500, 625], 'cologne-glacial': [310, 120, 500, 625], 'cologne-nocturne': [310, 130, 500, 625],
}
const campaign = path.join(root, 'source-images/campaign')
await Promise.all([
  ...products.map(async (name) => {
    const glass = name.startsWith('cologne')
    const late = await relight(source(name), glass)
    const square = (i) => (/cologne-(blue|noct)/.test(name) ? mirror(i, H) : widen(i, 0.5, H))
    const day = await square(await sharp(source(name)).png().toBuffer())
    await Promise.all([
      save(`${name}-studio`, source(name)), save(`${name}-late`, late), save(`${name}-detail`, await crop(name, ...details[name])),
      save(`${name}-square`, day), save(`${name}-square-late`, await relight(day, glass)),
    ])
  }),
  widen(source('meridian-coat'), 0.92).then((i) => save('coat-wide', i)),
  widen(source('still-jacket'), 1).then((i) => save('jacket-wide', i)),
  widen(source('veil-boot'), 0.45).then(relight).then((i) => save('boot-wide', i)),
  crop('meridian-coat', 380, 300, 420, 420).then((i) => save('wool', i)),
  crop('nocturne-bag', 270, 530, 580, 580).then((i) => save('leather', i)),
  crop('drape-shirt', 340, 560, 400, 400).then((i) => save('silk', i)),
  // Campaign photographs are optional: each page uses one when it exists and a studio image when it does not.
  ...(await readdir(campaign).catch(() => [])).filter((f) => /\.(png|jpe?g|webp)$/i.test(f)).map((f) => save(`campaign-${path.parse(f).name}`, path.join(campaign, f))),
])
await writeFile(path.join(root, 'src/data/images.json'), JSON.stringify(Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => (a < b ? -1 : 1))), null, 2) + '\n')
console.log(`${Object.keys(manifest).length} images written`)
