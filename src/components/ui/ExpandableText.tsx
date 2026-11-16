import { useEffect, useRef, useState } from 'react'

interface Props {
  text: string
  expanded: boolean
  onToggle: () => void
  className?: string
}

// Shows three lines of text and, only when there is more to read, a button
// that reveals the rest.
export function ExpandableText({ text, expanded, onToggle, className = '' }: Props) {
  const textRef = useRef<HTMLParagraphElement>(null)
  const [isTruncated, setIsTruncated] = useState(false)

  useEffect(() => {
    const element = textRef.current

    // While expanded nothing is cut off, so there is nothing to measure;
    // the last answer keeps the "Show less" button on screen.
    if (!element || expanded) {
      return
    }

    const measure = () => {
      setIsTruncated(element.scrollHeight > element.clientHeight + 1)
    }

    // The number of lines depends on the width, so measure again on resize.
    const observer = new ResizeObserver(measure)

    measure()
    observer.observe(element)

    return () => observer.disconnect()
  }, [text, expanded])

  return (
    <div className={className}>
      <p ref={textRef} className={expanded ? '' : 'line-clamp-3'}>
        {text}
      </p>

      {isTruncated && (
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={expanded}
          className="mt-1 cursor-pointer font-semibold text-amber-400 underline-offset-4 hover:underline"
        >
          {expanded ? 'Show less' : 'Read more'}
        </button>
      )}
    </div>
  )
}
