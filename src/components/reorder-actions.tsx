import { ChevronDown, ChevronUp, Trash2 } from 'lucide-react'

import { Button } from '#/components/ui/button'

type ReorderActionsProps = {
  index: number
  length: number
  onMoveUp: () => void
  onMoveDown: () => void
  onRemove: () => void
  removeLabel: string
}

export function ReorderActions({
  index,
  length,
  onMoveUp,
  onMoveDown,
  onRemove,
  removeLabel,
}: ReorderActionsProps) {
  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        disabled={index === 0}
        onClick={onMoveUp}
        aria-label="Move up"
      >
        <ChevronUp />
      </Button>
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        disabled={index === length - 1}
        onClick={onMoveDown}
        aria-label="Move down"
      >
        <ChevronDown />
      </Button>
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        onClick={onRemove}
        aria-label={removeLabel}
      >
        <Trash2 />
      </Button>
    </>
  )
}
