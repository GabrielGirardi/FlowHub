import type { AppState } from './types'

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
const keyOf = (item: unknown) => (item && typeof item === 'object' && 'id' in item ? item.id : item)

function revertFields<T extends object>(now: T, before: T, after: T): T {
  const changed = Object.entries(before).filter(([field, value]) => !same(value, after[field as keyof T]))
  return { ...now, ...Object.fromEntries(changed) }
}

function revertList(now: unknown[], before: unknown[], after: unknown[]) {
  const find = (list: unknown[], item: unknown) => list.find(other => keyOf(other) === keyOf(item))
  const result = now
    .filter(item => find(before, item) !== undefined || find(after, item) === undefined)
    .map(item => {
      const [old, changed] = [find(before, item), find(after, item)]
      return old && changed && typeof old === 'object' ? revertFields(item as object, old, changed) : item
    })
  before.forEach((item, index) => {
    if (find(after, item) === undefined && find(result, item) === undefined) result.splice(index, 0, item)
  })
  return result
}

/** Desfaz só o que a ação mudou e preserva o que veio depois dela. */
export function revert(now: AppState, before: AppState, after: AppState) {
  const target = now as unknown as Record<string, unknown>
  for (const part of Object.keys(before) as (keyof AppState)[]) {
    const [current, old, changed] = [now[part], before[part], after[part]]
    if (same(old, changed)) continue
    target[part] = Array.isArray(current) && Array.isArray(old) && Array.isArray(changed) && !same(current, changed)
      ? revertList(current, old, changed)
      : old
  }
}
