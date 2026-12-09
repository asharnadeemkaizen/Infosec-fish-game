/** Joins truthy class names: `classNames('a', cond && 'b')` → `'a b'` or `'a'`. */
export function classNames(...names: ReadonlyArray<string | false | null | undefined>): string {
  return names.filter(Boolean).join(' ');
}
