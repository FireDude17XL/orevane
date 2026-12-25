import manifest from './images.json'

export type ShotId = keyof typeof manifest
export const shot = (id: ShotId) => manifest[id]
export const shotUrl = (id: ShotId, width: number) => `${import.meta.env.BASE_URL}images/${id}-${width}.webp`
export const usesPlaceholders = Object.values(manifest).some((m) => m.placeholder)
