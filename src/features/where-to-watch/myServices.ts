import { createStore, useStore } from '@/shared/lib/createStore'
import { parseServices } from './services'
import type { ServiceId } from './services'

const STORAGE_KEY = 'movie-night-picker:services'

function read() {
  try {
    return parseServices(localStorage.getItem(STORAGE_KEY))
  } catch {
    // Storage may be blocked.
    return []
  }
}

// The services the visitor has, in every country they have looked at.
const services = createStore<ServiceId[]>(read())

services.subscribe(() => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(services.get()))
  } catch {
    // The choice still holds until the page is closed.
  }
})

export function toggleService(id: ServiceId) {
  services.set(current =>
    current.includes(id) ? current.filter(item => item !== id) : [...current, id],
  )
}

export function useMyServices() {
  return useStore(services)
}
