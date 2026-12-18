import type { KeyboardEvent } from 'react'
import type { Board, Pos } from '../types/sudoku'
import SudokuCell from './SudokuCell'

interface Props {
  board: Board
  solverMask: boolean[][]
  conflicts: boolean[][]
  selected: Pos | null
  onSelect: (pos: Pos) => void
  onInput: (value: number) => void // 1-9 = điền số, 0 = xóa
}

export default function SudokuBoard({
  board,
  solverMask,
  conflicts,
  selected,
  onSelect,
  onInput,
}: Props) {
  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (/^[1-9]$/.test(e.key)) {
      e.preventDefault()
      onInput(Number(e.key))
      return
    }
    if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
      e.preventDefault()
      onInput(0)
      return
    }

    const moves: Record<string, [number, number]> = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
    }
    const move = moves[e.key]
    if (!move) return
    e.preventDefault()
    if (!selected) {
      onSelect({ r: 0, c: 0 })
      return
    }
    const r = Math.min(8, Math.max(0, selected.r + move[0]))
    const c = Math.min(8, Math.max(0, selected.c + move[1]))
    onSelect({ r, c })
  }

  const selectedValue = selected ? board[selected.r][selected.c] : 0

  return (
    <div
      role="grid"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="grid aspect-square w-full max-w-[32rem] grid-cols-9 grid-rows-9 overflow-hidden rounded-md border-2 border-slate-800 outline-none focus-visible:ring-4 focus-visible:ring-blue-400"
    >
      {board.map((row, r) =>
        row.map((value, c) => {
          const isSelected = selected?.r === r && selected?.c === c
          const isRelated =
            !!selected &&
            (selected.r === r ||
              selected.c === c ||
              (Math.floor(selected.r / 3) === Math.floor(r / 3) &&
                Math.floor(selected.c / 3) === Math.floor(c / 3)))
          const isSameValue = selectedValue !== 0 && value === selectedValue

          return (
            <SudokuCell
              key={`${r}-${c}`}
              value={value}
              isSelected={isSelected}
              isRelated={isRelated}
              isSameValue={isSameValue}
              isConflict={conflicts[r][c]}
              isSolver={solverMask[r][c]}
              thickRight={c % 3 === 2 && c !== 8}
              thickBottom={r % 3 === 2 && r !== 8}
              onClick={() => onSelect({ r, c })}
            />
          )
        }),
      )}
    </div>
  )
}