export const LANGS = ['te', 'hi', 'ta', 'kn', 'ml', 'en'] as const

export type Lang = (typeof LANGS)[number]

/** One string per supported language. */
export type L10n = Record<Lang, string>

/** Same as L10n but some languages may be missing (falls back to English). */
export type PartialL10n = Partial<Record<Lang, string>>

export type DocId =
  | 'aadhaar'
  | 'income'
  | 'caste'
  | 'ration'
  | 'residence'
  | 'birth'

export interface DocContent {
  /** Plain-language name of the document. */
  name: string
  /** One or two short sentences: what this document is. */
  what: string
  /** What it is used for. */
  purpose: string[]
  /** Simple yes/no questions used for the "quick check". */
  questions: string[]
  /** Documents the applicant usually needs. */
  docs: string[]
  /** Steps to apply, in order. */
  steps: string[]
  /** Fee information, only when it could be verified. */
  fee: string | null
  /** Processing time, only when it could be verified. */
  time: string | null
  /** Office or department that issues it. */
  office: string
  /** How to follow up on the application. */
  tracking: string[]
}

export interface Portal {
  label: string
  url: string
}

export interface DocMeta {
  id: DocId
  icon: string
  /** Tint used behind the icon. */
  tone: string
  /** True when the certificate is issued by the state, so we must ask the state. */
  stateLevel: boolean
  /** Official links that were reachable when this demo was built. */
  portals: Portal[]
  content: Record<Lang, DocContent>
}

export interface StateInfo {
  id: string
  name: PartialL10n
  /** Portal for state-issued certificates, if one could be verified. */
  portal?: Portal
}

export type AppStatus = 'draft' | 'preparing' | 'demo_submitted' | 'demo_ready'

export interface DemoApplication {
  id: string
  docId: DocId
  stateId: string | null
  createdAt: number
  updatedAt: number
  status: AppStatus
  /** Checklist item ids that are done. */
  done: string[]
  note?: string
}

export interface Profile {
  lang: Lang | null
  /** State chosen by the user, used for state-issued certificates. */
  stateId: string | null
  voiceOn: boolean
  rate: number
  onboarded: boolean
}

export interface ChecklistState {
  [docId: string]: string[]
}
