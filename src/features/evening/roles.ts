// The parts of the bill, in the order they are shown. Their names are in the
// dictionaries (evening.roles).
export const ROLES = ['lead', 'dark', 'classic', 'short', 'wild'] as const

export type Role = (typeof ROLES)[number]
