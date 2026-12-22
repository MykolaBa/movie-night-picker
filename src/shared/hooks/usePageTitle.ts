import { useEffect } from 'react'

const SITE = 'Movie Night Picker'

// The name of the page in the browser tab, history and bookmarks; the site's
// name alone when there is none (the home page, a film still loading).
export function usePageTitle(title?: string | null) {
  useEffect(() => {
    document.title = title ? `${title} — ${SITE}` : SITE
  }, [title])
}
