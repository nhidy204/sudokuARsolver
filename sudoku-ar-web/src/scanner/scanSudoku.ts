import type { Board } from '../types/sudoku'

/**
 * HỢP ĐỒNG VỚI THÀNH VIÊN 1 (AI & Vision):
 * - Input : ImageData (ảnh chụp/tải lên, cạnh dài tối đa 1280px)
 * - Output: Board 9x9 (0 = ô trống), hoặc null nếu không tìm thấy bảng Sudoku trong ảnh
 * - Phần nặng (OpenCV, ONNX) nên chạy trong Web Worker bên trong hàm này.
 * Khi gắn module thật, thay phần thân hàm, giữ nguyên tên và kiểu dữ liệu.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function scanSudokuImage(_image: ImageData): Promise<Board | null> {
  throw new Error('NOT_IMPLEMENTED')
}