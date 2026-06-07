import { describe, expect, it } from 'vite-plus/test'

import { moveItem } from '#/lib/move-item'

describe('moveItem', () => {
  it('moves an item up', () => {
    expect(moveItem(['a', 'b', 'c'], 1, 'up')).toEqual(['b', 'a', 'c'])
  })

  it('moves an item down', () => {
    expect(moveItem(['a', 'b', 'c'], 1, 'down')).toEqual(['a', 'c', 'b'])
  })

  it('returns the same array when the target index is out of bounds', () => {
    const items = ['a', 'b']

    expect(moveItem(items, 0, 'up')).toBe(items)
    expect(moveItem(items, 1, 'down')).toBe(items)
  })
})
