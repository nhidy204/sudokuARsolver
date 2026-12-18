import { useState } from 'react'
import SudokuBoard from './components/SudokuBoard'
import NumberPad from './components/NumberPad'
import ScanPanel from './components/ScanPanel'
import { solveSudoku } from './solver/sudokuCsp'
import { samplePuzzle } from './data/samplePuzzle'
import {
  emptyBoard,
  emptyMask,
  findConflicts,
  type Board,
  type Pos,
} from './types/sudoku'

type Message = { type: 'error' | 'info' | 'success'; text: string }

export default function App() {
  const [board, setBoard] = useState<Board>(emptyBoard())
  const [solverMask, setSolverMask] = useState<boolean[][]>(emptyMask())
  const [selected, setSelected] = useState<Pos | null>(null)
  const [message, setMessage] = useState<Message | null>(null)
  const [scanOpen, setScanOpen] = useState(false)

  const conflicts = findConflicts(board)

  // Điền/xóa số ở ô đang chọn. Sửa đề thì lời giải cũ không còn đúng nên xóa luôn.
  const handleInput = (value: number) => {
    if (!selected) return
    const next = board.map((row, r) =>
      row.map((v, c) => (solverMask[r][c] ? 0 : v)),
    )
    next[selected.r][selected.c] = value
    setBoard(next)
    setSolverMask(emptyMask())
    setMessage(null)
  }

  // Điểm gắn solver: gọi solveSudoku() của thành viên 1
  const handleSolve = () => {
    if (conflicts.some((row) => row.some(Boolean))) {
      setMessage({ type: 'error', text: 'Đề có số bị trùng (ô màu đỏ), hãy sửa trước khi giải.' })
      return
    }
    try {
      const result = solveSudoku(board)
      if (!result) {
        setMessage({ type: 'error', text: 'Bảng này vô nghiệm.' })
        return
      }
      setSolverMask(board.map((row) => row.map((v) => v === 0)))
      setBoard(result)
      setMessage({ type: 'success', text: 'Đã giải xong!' })
    } catch (err) {
      const notReady = err instanceof Error && err.message === 'NOT_IMPLEMENTED'
      setMessage({
        type: notReady ? 'info' : 'error',
        text: notReady
          ? 'Chưa gắn solver (src/solver/sudokuCsp.ts).'
          : 'Solver bị lỗi, xem console.',
      })
      if (!notReady) console.error(err)
    }
  }

  // Nhận bảng từ module quét ảnh
  const handleScanned = (scanned: Board) => {
    setBoard(scanned.map((row) => [...row]))
    setSolverMask(emptyMask())
    setSelected(null)
    setMessage({
      type: 'success',
      text: 'Đã điền bảng từ ảnh. Hãy kiểm tra lại các ô rồi bấm Giải.',
    })
  }

  const handleClearSolution = () => {
    setBoard(board.map((row, r) => row.map((v, c) => (solverMask[r][c] ? 0 : v))))
    setSolverMask(emptyMask())
    setMessage(null)
  }

  const handleReset = () => {
    setBoard(emptyBoard())
    setSolverMask(emptyMask())
    setSelected(null)
    setMessage(null)
  }

  const handleLoadSample = () => {
    setBoard(samplePuzzle.map((row) => [...row]))
    setSolverMask(emptyMask())
    setSelected(null)
    setMessage(null)
  }

  const hasSolution = solverMask.some((row) => row.some(Boolean))
  const msgColor = {
    error: 'bg-red-100 text-red-700',
    info: 'bg-amber-100 text-amber-800',
    success: 'bg-emerald-100 text-emerald-700',
  }
  const actionBtn =
    'rounded-md px-4 py-2 font-medium disabled:cursor-not-allowed disabled:opacity-40'

  return (
    <main className="flex min-h-screen flex-col items-center gap-4 bg-slate-50 p-4">
      <h1 className="text-2xl font-bold text-slate-800">Sudoku AR Solver</h1>

      <SudokuBoard
        board={board}
        solverMask={solverMask}
        conflicts={conflicts}
        selected={selected}
        onSelect={setSelected}
        onInput={handleInput}
      />

      <NumberPad disabled={!selected} onInput={handleInput} />

      <div className="flex flex-wrap justify-center gap-2">
        <button
          onClick={() => setScanOpen(true)}
          className={`${actionBtn} bg-violet-600 text-white hover:bg-violet-700`}
        >
          Quét ảnh
        </button>
        <button
          onClick={handleSolve}
          className={`${actionBtn} bg-blue-600 text-white hover:bg-blue-700`}
        >
          Giải
        </button>
        <button
          onClick={handleClearSolution}
          disabled={!hasSolution}
          className={`${actionBtn} bg-slate-200 text-slate-800 hover:bg-slate-300`}
        >
          Xóa lời giải
        </button>
        <button
          onClick={handleLoadSample}
          className={`${actionBtn} bg-slate-200 text-slate-800 hover:bg-slate-300`}
        >
          Bảng mẫu
        </button>
        <button
          onClick={handleReset}
          className={`${actionBtn} bg-rose-100 text-rose-700 hover:bg-rose-200`}
        >
          Xóa hết
        </button>
      </div>

      {message && (
        <p className={`rounded-md px-4 py-2 text-sm font-medium ${msgColor[message.type]}`}>
          {message.text}
        </p>
      )}

      {scanOpen && (
        <ScanPanel onScanned={handleScanned} onClose={() => setScanOpen(false)} />
      )}
    </main>
  )
}