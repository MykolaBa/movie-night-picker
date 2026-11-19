import { twMerge } from 'tailwind-merge'
import type { ClassNameValue } from 'tailwind-merge'

// Joins class names and lets later Tailwind classes win over earlier ones,
// so `cn('h-11 px-5', 'h-12')` gives "px-5 h-12" — no "!important" hacks.
export function cn(...classes: ClassNameValue[]) {
  return twMerge(classes)
}
