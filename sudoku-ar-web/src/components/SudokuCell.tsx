interface Props {
  value: number
  isSelected: boolean
  isRelated: boolean // cùng hàng / cột / khối với ô đang chọn
  isSameValue: boolean // cùng số với ô đang chọn
  isConflict: boolean
  isSolver: boolean // số do solver điền
  thickRight: boolean
  thickBottom: boolean
  onClick: () => void
}

export default function SudokuCell({
  value,
  isSelected,
  isRelated,
  isSameValue,
  isConflict,
  isSolver,
  thickRight,
  thickBottom,
  onClick,
}: Props) {
  const bg = isSelected
    ? 'bg-blue-300'
    : isSameValue
      ? 'bg-blue-200'
      : isRelated
        ? 'bg-slate-100'
        : 'bg-white'

  const textColor = isConflict
    ? 'text-red-600'
    : isSolver
      ? 'text-emerald-600'
      : 'text-slate-900'

  const borderRight = thickRight
    ? 'border-r-2 border-r-slate-800'
    : 'border-r border-r-slate-300'
  const borderBottom = thickBottom
    ? 'border-b-2 border-b-slate-800'
    : 'border-b border-b-slate-300'

  return (
    <div
      role="gridcell"
      onClick={onClick}
      className={`flex cursor-pointer select-none items-center justify-center text-xl font-semibold sm:text-3xl ${bg} ${textColor} ${borderRight} ${borderBottom}`}
    >
      {value !== 0 ? value : ''}
    </div>
  )
}