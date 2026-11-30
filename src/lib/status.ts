import { tr } from '../i18n/ui'
import type { AppStatus, DemoApplication, Lang } from '../types'

export function statusLabel(lang: Lang, status: AppStatus): string {
  switch (status) {
    case 'draft':
      return tr(lang, 'statusDraft')
    case 'preparing':
      return tr(lang, 'statusPreparing')
    case 'demo_submitted':
      return tr(lang, 'statusDemoSubmitted')
    case 'demo_ready':
      return tr(lang, 'statusDemoReady')
  }
}

/** The checklist drives the status, except for the explicit demo submission. */
export function effectiveStatus(app: DemoApplication, progress: number): AppStatus {
  if (app.status === 'demo_submitted') return 'demo_submitted'
  if (progress >= 100) return 'demo_ready'
  if (progress > 0) return 'preparing'
  return 'draft'
}

export function statusTone(status: AppStatus): string {
  switch (status) {
    case 'draft':
      return 'grey'
    case 'preparing':
      return 'amber'
    case 'demo_ready':
      return 'blue'
    case 'demo_submitted':
      return 'green'
  }
}

export function shortDate(ts: number, lang: Lang): string {
  try {
    return new Intl.DateTimeFormat(lang === 'en' ? 'en-IN' : `${lang}-IN`, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(ts))
  } catch {
    return new Date(ts).toLocaleDateString()
  }
}
