// How to scroll the page from code: smoothly, or at once for people who asked
// their system for less motion.
export function getScrollBehavior(): ScrollBehavior {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ? 'auto'
    : 'smooth'
}
