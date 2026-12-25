import type { ShotId } from './images'

export type Frame = { shot: ShotId; time: string; text: string; alt: string; slug?: string }

export const frames: Frame[] = [
  { shot: 'hero', time: '17:00', text: 'The last direct light finds a doorway.', alt: 'A figure in a long navy coat stands in a vast concrete hall', slug: 'meridian-coat' },
  { shot: 'drape-look', time: '17:08', text: 'White cloth is the first thing to turn blue.', alt: 'Model in the Drape Shirt in profile, silk caught in movement', slug: 'drape-shirt' },
  { shot: 'arc-look', time: '17:15', text: 'Every step is drawn twice, once by its shadow.', alt: 'The Arc Trousers on concrete steps', slug: 'arc-trousers' },
  { shot: 'walk', time: '17:23', text: 'The colonnade keeps the time.', alt: 'A figure walks away down a long concrete colonnade' },
  { shot: 'still-look', time: '17:30', text: 'Half past. Nothing moves.', alt: 'Close view of the Still Jacket and its silver closure', slug: 'still-jacket' },
  { shot: 'nocturne-look', time: '17:38', text: 'Leather holds on to what light is left.', alt: 'The Nocturne Bag on a block of stone', slug: 'nocturne-bag' },
  { shot: 'veil-look', time: '17:45', text: 'The stone is wet, and louder than usual.', alt: 'The Veil Boot on a wet stone step', slug: 'veil-boot' },
  { shot: 'hall', time: '17:53', text: 'Cloth, with no one in it.', alt: 'A length of white silk hangs in an empty concrete hall' },
  { shot: 'meridian-look', time: '18:00', text: 'Then the outline is all you see.', alt: 'Model in the Meridian Coat, turned away beside a pillar', slug: 'meridian-coat' },
]
