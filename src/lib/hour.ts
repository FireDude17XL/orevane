import { createStore } from './store'

/** Minutes past 17:00. The whole site is lit by this one number. */
export const DEFAULT_MINUTE = 18
const clamp = (n: number) => Math.max(0, Math.min(60, n))

const store = createStore<number>('orevane:hour', DEFAULT_MINUTE, (raw) => (typeof raw === 'number' && Number.isFinite(raw) ? clamp(raw) : DEFAULT_MINUTE))

export type Phase = 'light' | 'dusk' | 'blue' | 'dark'
export const phaseOf = (m: number): Phase => (m < 22 ? 'light' : m < 38 ? 'dusk' : m < 52 ? 'blue' : 'dark')
export const phaseName: Record<Phase, string> = { light: 'Last light', dusk: 'Dusk', blue: 'Blue hour', dark: 'Dark' }
export const isLate = (m: number) => m >= 38
export const clock = (m: number) => (Math.round(m) >= 60 ? '18:00' : `17:${String(Math.round(m)).padStart(2, '0')}`)

function apply() {
  document.documentElement.dataset.phase = phaseOf(store.get())
}
store.subscribe(apply)
apply()

export const useHour = store.use
export const getHour = store.get
export const setHour = (m: number, persist = true) => store.set(clamp(m), persist)
