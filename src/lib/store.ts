import { useSyncExternalStore } from 'react'

/** A tiny persisted store. Storage failures (private mode, quota) are non-fatal. */
export function createStore<T>(key: string, fallback: T, parse: (raw: unknown) => T) {
  const read = (): T => {
    try {
      const raw = localStorage.getItem(key)
      return raw === null ? fallback : parse(JSON.parse(raw))
    } catch {
      return fallback
    }
  }
  let value = read()
  const listeners = new Set<() => void>()
  const emit = () => listeners.forEach((l) => l())
  window.addEventListener('storage', (e) => {
    if (e.key !== key) return
    value = read()
    emit()
  })
  const store = {
    get: () => value,
    set(next: T, persist = true) {
      value = next
      if (persist) {
        try {
          localStorage.setItem(key, JSON.stringify(next))
        } catch {
          /* keep the in-memory value */
        }
      }
      emit()
    },
    subscribe(l: () => void) {
      listeners.add(l)
      return () => void listeners.delete(l)
    },
    use: () => useSyncExternalStore(store.subscribe, store.get),
  }
  return store
}
