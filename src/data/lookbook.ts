import { campaign, type ShotId } from './images'

/**
 * `over` is laid on top at `amount`, so a frame can sit partway into the evening.
 * `focus` keeps the subject in view when the frame is cropped.
 */
export type Frame = { shot: ShotId; over?: ShotId; amount?: number; focus?: string; time: string; text: string; slug: string }

/** A campaign photograph replaces the studio version of a frame as soon as it exists. */
const frame = (name: string, f: Frame): Frame => {
  const shot = campaign(`look-${name}`)
  return shot ? { shot, time: f.time, text: f.text, slug: f.slug } : f
}

export const frames: Frame[] = [
  frame('glacial', { shot: 'cologne-glacial-square', time: '17:00', text: 'The last clear light comes straight through the glass.', slug: 'cologne-glacial' }),
  frame('shirt', { shot: 'drape-shirt-square', focus: '50% 0%', time: '17:08', text: 'White cloth is the first thing to turn blue.', slug: 'drape-shirt' }),
  frame('jacket', { shot: 'jacket-wide', focus: '100% 50%', time: '17:15', text: 'A sleeve, waiting for an arm.', slug: 'still-jacket' }),
  frame('bag', { shot: 'nocturne-bag-square', over: 'nocturne-bag-square-late', amount: 0.4, time: '17:23', text: 'Leather holds on to what light is left.', slug: 'nocturne-bag' }),
  frame('blue-hour', { shot: 'cologne-blue-hour-square', time: '17:30', text: 'Half past. The sky and the bottle agree.', slug: 'cologne-blue-hour' }),
  frame('trousers', { shot: 'arc-trousers-square', over: 'arc-trousers-square-late', amount: 0.75, focus: '50% 0%', time: '17:38', text: 'One crease, drawn from waist to floor.', slug: 'arc-trousers' }),
  frame('boot', { shot: 'boot-wide', focus: '43% 50%', time: '17:45', text: 'No footsteps yet.', slug: 'veil-boot' }),
  frame('nocturne', { shot: 'cologne-nocturne-square', over: 'cologne-nocturne-square-late', amount: 0.6, time: '17:53', text: 'You notice it before you see it.', slug: 'cologne-nocturne' }),
  frame('coat', { shot: 'meridian-coat-square-late', focus: '50% 0%', time: '18:00', text: 'Then the outline is all there is.', slug: 'meridian-coat' }),
]
