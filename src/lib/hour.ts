import { createStore } from './store'

/** Minutes past 17:00. The whole site is lit by this one number. */
export const DEFAULT_MINUTE = 18
const clamp = (n: number) => Math.max(0, Math.min(60, n))

const store = createStore<number>('orevane:hour', DEFAULT_MINUTE, (raw) => (typeof raw === 'number' && Number.isFinite(raw) ? clamp(raw) : DEFAULT_MINUTE))

export type Phase = 'light' | 'dusk' | 'blue' | 'dark'
export const phaseOf = (m: number): Phase => (m < 22 ? 'light' : m < 38 ? 'dusk' : m < 52 ? 'blue' : 'dark')
export const phaseName: Record<Phase, string> = { light: 'Last light', dusk: 'Dusk', blue: 'Blue hour', dark: 'After dark' }
export const clock = (m: number) => (Math.round(m) >= 60 ? '18:00' : `17:${String(Math.round(m)).padStart(2, '0')}`)

function apply() {
  const minute = store.get()
  const t = Math.min(1, Math.max(0, (minute - 14) / 32))
  document.documentElement.dataset.phase = phaseOf(minute)
  // How far each product photograph has crossed into its after-dark version.
  document.documentElement.style.setProperty('--late', String(t * t * (3 - 2 * t)))
}
store.subscribe(apply)
apply()

export const useHour = store.use
export const getHour = store.get
export const setHour = (m: number, persist = true) => store.set(clamp(m), persist)
