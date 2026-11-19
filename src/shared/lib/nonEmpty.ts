// A list with at least one item, so `list[0]` is always defined.
export type NonEmptyArray<T> = [T, ...T[]]

export function isNonEmpty<T>(list: T[]): list is NonEmptyArray<T> {
  return list.length > 0
}
