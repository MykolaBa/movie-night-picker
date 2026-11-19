import { useCallback } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'

const OPEN_PARAM = 'search'

interface SearchState {
  // Set when this tab opened the panel, so closing can step back.
  searchOpenedHere?: boolean
}

// The search panel lives in the address (?search=open plus its query and
// filters). Opening a film leaves that address behind, and the browser's
// Back button returns to it: panel open, filters and results as they were.
export function useSearchPanel() {
  const [searchParams, setSearchParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const openedHere = (location.state as SearchState | null)?.searchOpenedHere

  const open = () => {
    navigate(
      { pathname: location.pathname, search: `?${OPEN_PARAM}=open` },
      { state: { searchOpenedHere: true } satisfies SearchState },
    )
  }

  const close = useCallback(() => {
    if (openedHere) {
      // Step back over the history entry that opening the panel added, so
      // Back afterwards does not reopen it.
      navigate(-1)
    } else {
      // Arrived with the panel already open (a shared link, a reload).
      setSearchParams({}, { replace: true })
    }
  }, [openedHere, navigate, setSearchParams])

  return { isOpen: searchParams.has(OPEN_PARAM), open, close }
}
