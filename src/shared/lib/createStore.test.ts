import { describe, expect, it, vi } from 'vitest'
import { createStore } from './createStore'

describe('createStore', () => {
  it('sets a value or an update function', () => {
    const store = createStore(1)

    store.set(2)
    store.set(current => current + 3)

    expect(store.get()).toBe(5)
  })

  it('notifies listeners only when the value changes', () => {
    const store = createStore('a')
    const listener = vi.fn()
    const unsubscribe = store.subscribe(listener)

    store.set('a')
    expect(listener).not.toHaveBeenCalled()

    store.set('b')
    expect(listener).toHaveBeenCalledTimes(1)

    unsubscribe()
    store.set('c')
    expect(listener).toHaveBeenCalledTimes(1)
  })
})
