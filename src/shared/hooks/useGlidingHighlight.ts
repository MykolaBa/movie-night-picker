import { useLayoutEffect } from 'react'
import type { RefObject } from 'react'

// Moves one highlight element onto the list item marked data-index={index},
// so a single shape glides between items instead of each item lighting up
// on its own. The highlight and the items must share a positioned parent.
// It is moved directly rather than through state, so it follows the pointer
// without re-rendering the list.
//
// With index null the highlight stays where it is (the caller fades it
// out), and the next time it is shown it appears in place rather than
// gliding in from wherever it was last.
export function useGlidingHighlight(
  listRef: RefObject<HTMLElement | null>,
  highlightRef: RefObject<HTMLElement | null>,
  index: number | null,
  // Anything else that can move the items, such as the list's contents.
  layoutKey?: unknown,
) {
  useLayoutEffect(() => {
    const highlight = highlightRef.current

    if (!highlight) {
      return
    }

    if (index === null) {
      highlight.dataset.placed = 'false'

      return
    }

    const item = listRef.current?.querySelector<HTMLElement>(
      `[data-index="${index}"]`,
    )

    if (!item) {
      return
    }

    const isFirstPlacement = highlight.dataset.placed !== 'true'

    if (isFirstPlacement) {
      highlight.style.transition = 'none'
    }

    highlight.style.height = `${item.offsetHeight}px`
    highlight.style.transform = `translateY(${item.offsetTop}px)`
    highlight.dataset.placed = 'true'

    if (isFirstPlacement) {
      // Read layout once so the jump is applied before transitions return.
      void highlight.offsetHeight
      highlight.style.transition = ''
    }
  }, [listRef, highlightRef, index, layoutKey])
}
