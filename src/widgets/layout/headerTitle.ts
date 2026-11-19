import { createStore, useStore } from '@/shared/lib/createStore'

// Lets a page put its own title in the header in place of the site name:
// the movie page shows the film's name there.
const headerTitle = createStore<string | null>(null)

export const setHeaderTitle = headerTitle.set

export function useHeaderTitle() {
  return useStore(headerTitle)
}
