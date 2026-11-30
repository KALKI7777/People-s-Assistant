import { CheckIcon } from './Icons'

interface ProgressProps {
  value: number
  label?: string
  tone?: 'blue' | 'green'
}

export function Progress({ value, label, tone = 'blue' }: ProgressProps) {
  const clamped = Math.max(0, Math.min(100, value))
  return (
    <div className="progress">
      {label ? (
        <div className="progress-head">
          <span>{label}</span>
          <span className="progress-value">{clamped}%</span>
        </div>
      ) : null}
      <div
        className={`progress-track progress-track--${tone}`}
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? 'Progress'}
      >
        <div className="progress-fill" style={{ width: `${clamped}%` }} />
      </div>
    </div>
  )
}

interface ChecklistProps {
  items: { id: string; label: string }[]
  done: string[]
  onToggle: (id: string) => void
  numbered?: boolean
  label: string
}

export function Checklist({ items, done, onToggle, numbered = false, label }: ChecklistProps) {
  return (
    <ul className="checklist" aria-label={label}>
      {items.map((item, index) => {
        const checked = done.includes(item.id)
        return (
          <li key={item.id}>
            <label className={`check-row ${checked ? 'is-done' : ''}`}>
              <input
                type="checkbox"
                checked={checked}
                onChange={() => onToggle(item.id)}
                className="check-input"
              />
              <span className="check-box" aria-hidden="true">
                {checked ? <CheckIcon size={16} /> : null}
              </span>
              {numbered ? <span className="check-number">{index + 1}</span> : null}
              <span className="check-text">{item.label}</span>
            </label>
          </li>
        )
      })}
    </ul>
  )
}
