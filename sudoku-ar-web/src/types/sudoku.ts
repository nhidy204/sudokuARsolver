export type Board = number[][] // 0 = ô trống
export type Pos = { r: number; c: number }

export const emptyBoard = (): Board =>
  Array.from({ length: 9 }, () => Array<number>(9).fill(0))

export const emptyMask = (): boolean[][] =>
  Array.from({ length: 9 }, () => Array<boolean>(9).fill(false))

// Trả về mảng 9x9: true nếu ô đó bị trùng số với ô khác trong hàng/cột/khối
export function findConflicts(board: Board): boolean[][] {
  const result = emptyMask()
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const v = board[r][c]
      if (v === 0) continue
      for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
          if (i === r && j === c) continue
          const sameRow = i === r
          const sameCol = j === c
          const sameBox =
            Math.floor(i / 3) === Math.floor(r / 3) &&
            Math.floor(j / 3) === Math.floor(c / 3)
          if ((sameRow || sameCol || sameBox) && board[i][j] === v) {
            result[r][c] = true
          }
        }
      }
    }
  }
  return result
}