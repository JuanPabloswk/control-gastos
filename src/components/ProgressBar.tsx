import { memo } from 'react'

export const ProgressBar = memo(function ProgressBar({
  value,
  color,
}: {
  value: number
  color: string
}) {
  const pct = Math.max(0, Math.min(100, value))
  return (
    <div
      className="progress"
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className="progress__fill" style={{ width: `${pct}%`, backgroundColor: color }} />
    </div>
  )
})