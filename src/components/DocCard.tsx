import { DOC_BY_ID } from '../i18n/documents'
import type { DocId, Lang } from '../types'
import { ChevronIcon } from './Icons'

interface DocCardProps {
  docId: DocId
  lang: Lang
  progress?: number
  compact?: boolean
}

export function DocCard({ docId, lang, progress, compact = false }: DocCardProps) {
  const doc = DOC_BY_ID[docId]
  const c = doc.content[lang]
  return (
    <a className={`doc-card ${compact ? 'doc-card--compact' : ''}`} href={`#/guide/${docId}`}>
      <span className={`doc-icon tone-${doc.tone}`} aria-hidden="true">
        {doc.icon}
      </span>
      <span className="doc-card-body">
        <span className="doc-card-name">{c.name}</span>
        {!compact ? <span className="doc-card-desc">{c.what}</span> : null}
        {typeof progress === 'number' ? (
          <span className="doc-card-progress">
            <span className="doc-card-progress-track">
              <span style={{ width: `${progress}%` }} />
            </span>
            <span className="doc-card-progress-text">{progress}%</span>
          </span>
        ) : null}
      </span>
      <ChevronIcon size={18} className="doc-card-chevron" />
    </a>
  )
}
