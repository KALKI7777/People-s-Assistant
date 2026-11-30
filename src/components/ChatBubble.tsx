import type { Msg } from '../lib/dialog'
import type { Chip } from '../lib/dialog'
import { DOC_BY_ID } from '../i18n/documents'
import { tr } from '../i18n/ui'
import type { Lang } from '../types'
import { ChevronIcon, SpeakerIcon } from './Icons'

interface ChipRowProps {
  chips: Chip[]
  onPick: (chip: Chip) => void
}

export function ChipRow({ chips, onPick }: ChipRowProps) {
  return (
    <div className="chip-row">
      {chips.map((chip) => (
        <button
          key={`${chip.kind}-${chip.value}`}
          type="button"
          className={`chip chip--${chip.kind}`}
          onClick={() => onPick(chip)}
        >
          {chip.kind === 'doc' && chip.docId ? (
            <span aria-hidden="true">{DOC_BY_ID[chip.docId].icon}</span>
          ) : null}
          {chip.label}
        </button>
      ))}
    </div>
  )
}

interface ChatBubbleProps {
  msg: Msg
  lang: Lang
  onSpeak: (msg: Msg) => void
  onPickChip: (chip: Chip) => void
  speaking: boolean
}

export function ChatBubble({ msg, lang, onSpeak, onPickChip, speaking }: ChatBubbleProps) {
  if (msg.role === 'user') {
    return (
      <div className="bubble-row bubble-row--user">
        <div className="bubble bubble--user">{msg.text}</div>
      </div>
    )
  }

  return (
    <div className="bubble-row bubble-row--assistant">
      <span className="bubble-avatar" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <rect x="9" y="2.5" width="6" height="11" rx="3" fill="currentColor" stroke="none" />
          <path d="M5.5 11a6.5 6.5 0 0 0 13 0" />
          <path d="M12 17.5V21" />
        </svg>
      </span>
      <div className="bubble bubble--assistant">
        <p className="bubble-text">{msg.text}</p>

        <div className="bubble-actions">
          <button
            type="button"
            className={`icon-btn icon-btn--small ${speaking ? 'is-speaking' : ''}`}
            onClick={() => onSpeak(msg)}
            aria-label={tr(lang, 'listenAll')}
            title={tr(lang, 'listenAll')}
          >
            <SpeakerIcon size={18} />
          </button>
          {msg.docId ? (
            <a className="bubble-link" href={`#/guide/${msg.docId}`}>
              {tr(lang, 'openGuide')}
              <ChevronIcon size={16} />
            </a>
          ) : null}
        </div>

        {msg.chips?.length ? (
          <div className="bubble-chips">
            <ChipRow chips={msg.chips} onPick={onPickChip} />
          </div>
        ) : null}
      </div>
    </div>
  )
}
