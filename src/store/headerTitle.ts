import { useSyncExternalStore } from 'react'

// Lets a page put its own title in the header in place of the site name:
// the movie page shows the film's name there.
const listeners = new Set<() => void>()
let title: string | null = null

function subscribe(listener: () => void) {
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}

export function setHeaderTitle(next: string | null) {
  if (next !== title) {
    title = next
    listeners.forEach(listener => listener())
  }
}

export function useHeaderTitle() {
  return useSyncExternalStore(subscribe, () => title)
}
