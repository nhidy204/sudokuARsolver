interface Props {
  disabled: boolean
  onInput: (value: number) => void
}

export default function NumberPad({ disabled, onInput }: Props) {
  const btn =
    'rounded-md bg-slate-200 py-3 text-xl font-semibold text-slate-800 hover:bg-slate-300 active:bg-slate-400 disabled:cursor-not-allowed disabled:opacity-40'

  return (
    <div className="grid w-full max-w-[32rem] grid-cols-5 gap-2 sm:grid-cols-10">
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
        <button
          key={n}
          type="button"
          disabled={disabled}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onInput(n)}
          className={btn}
        >
          {n}
        </button>
      ))}
      <button
        type="button"
        disabled={disabled}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => onInput(0)}
        className={`${btn} bg-rose-100 text-rose-700 hover:bg-rose-200`}
      >
        Xóa
      </button>
    </div>
  )
}