import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { scanSudokuImage } from '../scanner/scanSudoku'
import type { Board } from '../types/sudoku'

interface Props {
  onScanned: (board: Board) => void
  onClose: () => void
}

type Mode = 'idle' | 'camera' | 'preview'
type Facing = 'environment' | 'user'

const MAX_SIDE = 1280 // giới hạn cạnh dài của ảnh gửi cho module nhận diện

function toImageData(source: CanvasImageSource, width: number, height: number): ImageData {
  const scale = Math.min(1, MAX_SIDE / Math.max(width, height))
  const w = Math.round(width * scale)
  const h = Math.round(height * scale)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('NO_CANVAS')
  ctx.drawImage(source, 0, 0, w, h)
  return ctx.getImageData(0, 0, w, h)
}

function toPreviewUrl(image: ImageData): string {
  const canvas = document.createElement('canvas')
  canvas.width = image.width
  canvas.height = image.height
  canvas.getContext('2d')?.putImageData(image, 0, 0)
  return canvas.toDataURL('image/jpeg', 0.8)
}

function isValidBoard(b: unknown): b is Board {
  return (
    Array.isArray(b) &&
    b.length === 9 &&
    b.every(
      (row) =>
        Array.isArray(row) &&
        row.length === 9 &&
        row.every((v) => Number.isInteger(v) && v >= 0 && v <= 9),
    )
  )
}

export default function ScanPanel({ onScanned, onClose }: Props) {
  const [mode, setMode] = useState<Mode>('idle')
  const [facing, setFacing] = useState<Facing>('environment')
  const [image, setImage] = useState<ImageData | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  // Bật camera khi vào chế độ camera; tự tắt khi đổi chế độ / đóng cửa sổ
  useEffect(() => {
    if (mode !== 'camera') return
    let cancelled = false
    let stream: MediaStream | null = null

    const start = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: facing,
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        })
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop())
          return
        }
        const video = videoRef.current
        if (video) {
          video.srcObject = stream
          await video.play()
        }
      } catch (err) {
        if (cancelled) return
        const denied = err instanceof DOMException && err.name === 'NotAllowedError'
        setError(
          denied
            ? 'Bạn chưa cho phép dùng camera. Hãy cấp quyền trong trình duyệt hoặc chọn ảnh từ máy.'
            : 'Không mở được camera. Hãy thử chọn ảnh từ máy.',
        )
        setMode('idle')
      }
    }
    start()

    return () => {
      cancelled = true
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [mode, facing])

  const showPreview = (data: ImageData) => {
    setImage(data)
    setPreviewUrl(toPreviewUrl(data))
    setError(null)
    setMode('preview')
  }

  const handleCapture = () => {
    const video = videoRef.current
    if (!video || !video.videoWidth) return
    showPreview(toImageData(video, video.videoWidth, video.videoHeight))
  }

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const bitmap = await createImageBitmap(file)
      const data = toImageData(bitmap, bitmap.width, bitmap.height)
      bitmap.close()
      showPreview(data)
    } catch {
      setError('Không đọc được ảnh này, hãy thử ảnh khác.')
    }
  }

  const handleRetake = () => {
    setImage(null)
    setPreviewUrl(null)
    setError(null)
    setMode('idle')
  }

  const handleScan = async () => {
    if (!image) return
    setLoading(true)
    setError(null)
    try {
      const result = await scanSudokuImage(image)
      if (!result) {
        setError('Không tìm thấy bảng Sudoku trong ảnh. Hãy chụp rõ, đủ sáng và thấy trọn bảng.')
      } else if (!isValidBoard(result)) {
        setError('Kết quả nhận diện không hợp lệ (cần bảng 9x9, số từ 0 đến 9).')
      } else {
        onScanned(result)
        onClose()
        return
      }
    } catch (err) {
      if (err instanceof Error && err.message === 'NOT_IMPLEMENTED') {
        setError('Chưa gắn module nhận diện (src/scanner/scanSudoku.ts).')
      } else {
        console.error(err)
        setError('Nhận diện bị lỗi, xem console.')
      }
    } finally {
      setLoading(false)
    }
  }

  const btn = 'rounded-md px-4 py-2 font-medium disabled:cursor-not-allowed disabled:opacity-40'
  const primary = `${btn} bg-blue-600 text-white hover:bg-blue-700`
  const secondary = `${btn} bg-slate-200 text-slate-800 hover:bg-slate-300`

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="flex max-h-full w-full max-w-lg flex-col gap-3 overflow-y-auto rounded-lg bg-white p-4 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800">Quét Sudoku từ ảnh</h2>
          <button onClick={onClose} className={secondary} aria-label="Đóng">
            ✕
          </button>
        </div>

        {mode === 'idle' && (
          <div className="flex flex-col gap-2">
            <p className="text-sm text-slate-600">
              Chụp hoặc chọn ảnh có trọn bảng Sudoku, đủ sáng, không bị lóa.
            </p>
            <button onClick={() => setMode('camera')} className={primary}>
              Bật camera
            </button>
            <button onClick={() => fileRef.current?.click()} className={secondary}>
              Chọn ảnh từ máy
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleFile}
              className="hidden"
            />
          </div>
        )}

        {mode === 'camera' && (
          <div className="flex flex-col gap-2">
            <div className="relative overflow-hidden rounded-md bg-black">
              <video ref={videoRef} playsInline muted className="w-full" />
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="aspect-square h-4/5 rounded border-2 border-dashed border-white/80" />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={handleCapture} className={primary}>
                Chụp
              </button>
              <button
                onClick={() => setFacing((f) => (f === 'environment' ? 'user' : 'environment'))}
                className={secondary}
              >
                Đổi camera
              </button>
              <button onClick={handleRetake} className={secondary}>
                Hủy
              </button>
            </div>
          </div>
        )}

        {mode === 'preview' && previewUrl && (
          <div className="flex flex-col gap-2">
            <img src={previewUrl} alt="Ảnh đã chọn" className="w-full rounded-md" />
            <div className="flex flex-wrap gap-2">
              <button onClick={handleScan} disabled={loading} className={primary}>
                {loading ? 'Đang nhận diện...' : 'Quét & điền vào bảng'}
              </button>
              <button onClick={handleRetake} disabled={loading} className={secondary}>
                Chụp / chọn lại
              </button>
            </div>
          </div>
        )}

        {error && (
          <p className="rounded-md bg-red-100 px-3 py-2 text-sm font-medium text-red-700">
            {error}
          </p>
        )}
      </div>
    </div>
  )
}