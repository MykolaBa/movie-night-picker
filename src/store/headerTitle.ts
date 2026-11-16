import { useSyncExternalStore } from 'react'

// Lets a page lend its title to the header: the movie page sets the film's
// name and shows it there once its own heading has scrolled out of view.
interface HeaderTitle {
  text: string | null
  visible: boolean
}

const listeners = new Set<() => void>()
let state: HeaderTitle = { text: null, visible: false }

function update(next: HeaderTitle) {
  if (next.text === state.text && next.visible === state.visible) {
    return
  }

  state = next
  listeners.forEach(listener => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}

export function setHeaderTitle(text: string | null) {
  update({ text, visible: false })
}

export function setHeaderTitleVisible(visible: boolean) {
  update({ text: state.text, visible })
}

export function useHeaderTitle() {
  return useSyncExternalStore(subscribe, () => state)
}
