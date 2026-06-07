export function moveItem<T>(
  items: Array<T>,
  index: number,
  direction: 'up' | 'down',
): Array<T> {
  const targetIndex = direction === 'up' ? index - 1 : index + 1

  if (targetIndex < 0 || targetIndex >= items.length) {
    return items
  }

  const next = [...items]
  ;[next[index], next[targetIndex]] = [next[targetIndex], next[index]]
  return next
}
