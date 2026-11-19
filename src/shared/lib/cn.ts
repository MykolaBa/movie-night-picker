export type ClassValue = string | false | null | undefined

// Joins class names, skipping empty ones: cn('a', isOn && 'b').
//
// It does not resolve conflicts: in Tailwind the stylesheet decides which of
// two clashing classes wins, not their order here. Components therefore
// offer options (variant, size, shape) instead of letting callers override
// their classes.
export function cn(...classes: ClassValue[]) {
  return classes.filter(Boolean).join(' ')
}
