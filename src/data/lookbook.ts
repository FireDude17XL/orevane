import type { ShotId } from './images'

/** `over` is laid on top at `amount`, so a frame can sit partway into the evening. */
/** `focus` keeps the subject in view when the frame is cropped. */
export type Frame = { shot: ShotId; over?: ShotId; amount?: number; focus?: string; time: string; text: string; slug: string }

export const frames: Frame[] = [
  { shot: 'cologne-glacial-studio', time: '17:00', text: 'The last clear light comes straight through the glass.', slug: 'cologne-glacial' },
  { shot: 'drape-shirt-studio', over: 'drape-shirt-late', amount: 0.12, time: '17:08', text: 'White cloth is the first thing to turn blue.', slug: 'drape-shirt' },
  { shot: 'jacket-wide', focus: '100% 50%', time: '17:15', text: 'A sleeve, waiting for an arm.', slug: 'still-jacket' },
  { shot: 'nocturne-bag-studio', over: 'nocturne-bag-late', amount: 0.35, time: '17:23', text: 'Leather holds on to what light is left.', slug: 'nocturne-bag' },
  { shot: 'cologne-blue-hour-studio', over: 'cologne-blue-hour-late', amount: 0.35, time: '17:30', text: 'Half past. The sky and the bottle agree.', slug: 'cologne-blue-hour' },
  { shot: 'arc-trousers-studio', over: 'arc-trousers-late', amount: 0.7, focus: '50% 6%', time: '17:38', text: 'One crease, drawn from waist to floor.', slug: 'arc-trousers' },
  { shot: 'boot-wide', focus: '43% 50%', time: '17:45', text: 'No footsteps yet.', slug: 'veil-boot' },
  { shot: 'cologne-nocturne-late', time: '17:53', text: 'You notice it before you see it.', slug: 'cologne-nocturne' },
  { shot: 'meridian-coat-late', focus: '50% 6%', time: '18:00', text: 'Then the outline is all there is.', slug: 'meridian-coat' },
]
