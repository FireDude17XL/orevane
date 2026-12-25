import json from './images.json'

export type ShotId = string
type Shot = { width: number; height: number; widths: number[] }
const manifest: Record<string, Shot> = json

export const shot = (id: ShotId): Shot => {
  const s = manifest[id]
  if (!s) throw new Error(`No image called ${id}. Run npm run images.`)
  return s
}
export const shotUrl = (id: ShotId, width: number) => `${import.meta.env.BASE_URL}images/${id}-${width}.webp`

/** Campaign photographs live in source-images/campaign and are used as soon as they exist. */
export const campaign = (name: string): ShotId | undefined => (manifest[`campaign-${name}`] ? `campaign-${name}` : undefined)
