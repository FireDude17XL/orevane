import manifest from './images.json'

export type ShotId = keyof typeof manifest
type Shot = { width: number; height: number; widths: number[] }
export const shot = (id: ShotId): Shot => manifest[id]
export const shotUrl = (id: ShotId, width: number) => `${import.meta.env.BASE_URL}images/${id}-${width}.webp`
