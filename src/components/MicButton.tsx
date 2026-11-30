import { MicIcon, StopIcon } from './Icons'

interface MicButtonProps {
  listening: boolean
  onClick: () => void
  label: string
  sublabel?: string
  size?: 'lg' | 'md'
  disabled?: boolean
  hideLabel?: boolean
}

export function MicButton({
  listening,
  onClick,
  label,
  sublabel,
  size = 'lg',
  disabled = false,
  hideLabel = false,
}: MicButtonProps) {
  return (
    <div className={`mic-wrap mic-wrap--${size}`}>
      <div className={`mic-halo ${listening ? 'is-listening' : ''}`} aria-hidden="true">
        <span className="mic-ring mic-ring--1" />
        <span className="mic-ring mic-ring--2" />
        <button
          type="button"
          className={`mic-btn ${listening ? 'is-listening' : ''}`}
          onClick={onClick}
          aria-pressed={listening}
          aria-label={listening ? label : label}
          disabled={disabled}
        >
          {listening ? <StopIcon size={34} /> : <MicIcon size={38} />}
        </button>
      </div>
      {hideLabel ? null : (
        <p className="mic-label" aria-live="polite">
          {label}
        </p>
      )}
      {sublabel ? <p className="mic-sublabel">{sublabel}</p> : null}
    </div>
  )
}
