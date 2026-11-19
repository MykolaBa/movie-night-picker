import { useEffect, useRef } from 'react'

// Calls onLoadMore whenever the returned element comes close to the viewport.
export function useInfiniteScroll(onLoadMore: () => void, enabled: boolean) {
  const sentinelRef = useRef<HTMLDivElement>(null)
  const callbackRef = useRef(onLoadMore)

  useEffect(() => {
    callbackRef.current = onLoadMore
  })

  useEffect(() => {
    const sentinel = sentinelRef.current

    if (!sentinel || !enabled) {
      return
    }

    const observer = new IntersectionObserver(
      entries => {
        if (entries[0]?.isIntersecting) {
          callbackRef.current()
        }
      },
      { rootMargin: '600px' },
    )

    observer.observe(sentinel)

    return () => observer.disconnect()
  }, [enabled])

  return sentinelRef
}
