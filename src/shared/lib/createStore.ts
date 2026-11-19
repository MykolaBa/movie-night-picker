import { useSyncExternalStore } from 'react'

export interface Store<T> {
  get: () => T
  set: (next: T | ((current: T) => T)) => void
  subscribe: (listener: () => void) => () => void
}

// A tiny external store: a value, a way to change it and a way to listen.
// Components read it with useStore(), which re-renders them on change.
export function createStore<T>(initial: T): Store<T> {
  let state = initial
  const listeners = new Set<() => void>()

  return {
    get: () => state,
    set: next => {
      const value =
        typeof next === 'function' ? (next as (current: T) => T)(state) : next

      if (!Object.is(value, state)) {
        state = value
        listeners.forEach(listener => listener())
      }
    },
    subscribe: listener => {
      listeners.add(listener)

      return () => {
        listeners.delete(listener)
      }
    },
  }
}

// The selector must return a stable value (a primitive or a part of the
// state), or the component would re-render on every change.
export function useStore<T, S = T>(
  store: Store<T>,
  selector: (state: T) => S = state => state as unknown as S,
) {
  return useSyncExternalStore(store.subscribe, () => selector(store.get()))
}
