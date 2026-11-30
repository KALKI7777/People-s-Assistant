import { chat } from '../i18n/chat'
import { DOCS, DOC_BY_ID } from '../i18n/documents'
import { STATES, statePortal } from '../i18n/states'
import { tr } from '../i18n/ui'
import type { DocId, DocMeta, Lang } from '../types'
import { parse } from './nlu'

export interface Chip {
  label: string
  /** Value sent back into the conversation when tapped. */
  value: string
  kind: 'doc' | 'state' | 'yes' | 'no' | 'topic'
  docId?: DocId
}

export interface Msg {
  id: string
  role: 'assistant' | 'user'
  text: string
  /** What the voice reads out. Kept separate so lists can be spoken naturally. */
  speak: string
  /** Shorter, easier wording used by the "Simpler" button. */
  simple?: string
  chips?: Chip[]
  docId?: DocId
  kind?: 'text' | 'summary'
}

export interface DialogState {
  docId: DocId | null
  stateId: string | null
  hasAadhaar: boolean | null
  pending: 'doc' | 'state' | 'aadhaar' | null
}

export interface Reply {
  messages: Msg[]
  state: DialogState
  action?: 'repeat' | 'simpler'
}

export const EMPTY_STATE: DialogState = {
  docId: null,
  stateId: null,
  hasAadhaar: null,
  pending: 'doc',
}

let counter = 0
function nextId(): string {
  counter += 1
  return `m${Date.now().toString(36)}${counter}`
}

function assistant(
  text: string,
  speak: string,
  extra: Partial<Omit<Msg, 'id' | 'role' | 'text' | 'speak'>> = {},
): Msg {
  return { id: nextId(), role: 'assistant', text, speak, ...extra }
}

export function userMessage(text: string): Msg {
  return { id: nextId(), role: 'user', text, speak: text }
}

export function docChips(lang: Lang): Chip[] {
  return DOCS.map((d) => ({
    label: d.content[lang].name,
    value: d.id,
    kind: 'doc' as const,
    docId: d.id,
  }))
}

export function stateChips(lang: Lang): Chip[] {
  return STATES.filter((s) => ['ap', 'ts', 'tn', 'ka', 'kl', 'other'].includes(s.id)).map((s) => ({
    label: s.name[lang] ?? s.name.en ?? s.id,
    value: s.id,
    kind: 'state' as const,
  }))
}

function topicChips(lang: Lang): Chip[] {
  return [
    { label: tr(lang, 'howToApply'), value: 'steps', kind: 'topic' },
    { label: tr(lang, 'docsNeeded'), value: 'documents', kind: 'topic' },
    { label: tr(lang, 'feeAndTime'), value: 'fee', kind: 'topic' },
    { label: tr(lang, 'whereToApply'), value: 'office', kind: 'topic' },
    { label: tr(lang, 'howToTrack'), value: 'status', kind: 'topic' },
  ]
}

function yesNoChips(lang: Lang): Chip[] {
  return [
    { label: tr(lang, 'yes'), value: 'yes', kind: 'yes' },
    { label: tr(lang, 'no'), value: 'no', kind: 'no' },
  ]
}

export function welcome(lang: Lang): Reply {
  const msg = assistant(chat(lang, 'welcome'), chat(lang, 'welcome'), {
    chips: docChips(lang),
    kind: 'text',
  })
  return { messages: [msg], state: { ...EMPTY_STATE } }
}

function askState(lang: Lang, state: DialogState): Reply {
  const msg = assistant(chat(lang, 'askState'), chat(lang, 'askState'), {
    chips: stateChips(lang),
  })
  return { messages: [msg], state: { ...state, pending: 'state' } }
}

function askAadhaar(lang: Lang, state: DialogState): Reply {
  const msg = assistant(chat(lang, 'askAadhaar'), chat(lang, 'askAadhaar'), {
    chips: yesNoChips(lang),
  })
  return { messages: [msg], state: { ...state, pending: 'aadhaar' } }
}

function summaryMsg(lang: Lang, doc: DocMeta, ack?: string): Msg {
  const c = doc.content[lang]
  const first = c.docs.slice(0, 3)
  const intro = chat(lang, 'summaryIntro', { name: c.name })
  const outro = chat(lang, 'summaryOutro')
  const text = `${ack ? `${ack}\n\n` : ''}${intro}\n\n${first.map((d) => `• ${d}`).join('\n')}\n\n${outro}`
  const speak = `${ack ? `${ack} ` : ''}${intro} ${first.join('. ')}. ${outro}`
  const simple = `${c.name}. ${c.docs.slice(0, 2).join('. ')}.`
  return assistant(text, speak, { simple, chips: topicChips(lang), docId: doc.id, kind: 'summary' })
}

function nextStep(lang: Lang, state: DialogState, ack?: string): Reply {
  const doc = state.docId ? DOC_BY_ID[state.docId] : null
  if (!doc) {
    const msg = assistant(chat(lang, 'noDocYet'), chat(lang, 'noDocYet'), { chips: docChips(lang) })
    return { messages: [msg], state: { ...state, pending: 'doc' } }
  }
  if (doc.stateLevel && !state.stateId) return askState(lang, state)
  if (state.hasAadhaar === null) return askAadhaar(lang, state)
  const s = { ...state, pending: null }
  return { messages: [summaryMsg(lang, doc, ack)], state: s }
}

function answerTopic(lang: Lang, doc: DocMeta, topic: string, stateId: string | null): Reply {
  const c = doc.content[lang]
  let text = ''
  let speak = ''
  let simple = ''

  switch (topic) {
    case 'documents': {
      text = `${chat(lang, 'docsIntro', { name: c.name })}\n\n${c.docs.map((d) => `• ${d}`).join('\n')}`
      speak = `${chat(lang, 'docsIntro', { name: c.name })} ${c.docs.join('. ')}`
      simple = c.docs.slice(0, 3).join('. ')
      break
    }
    case 'steps': {
      text = `${chat(lang, 'hereAreSteps', { name: c.name })}\n\n${c.steps
        .map((s, i) => `${i + 1}. ${s}`)
        .join('\n')}`
      speak = `${chat(lang, 'hereAreSteps', { name: c.name })} ${c.steps
        .map((s, i) => `${chat(lang, 'stepPrefix', { n: i + 1 })}${s}`)
        .join('. ')}`
      simple = c.steps[0]
      break
    }
    case 'fee': {
      const fee = c.fee ?? chat(lang, 'feeUnknown')
      const timeLine = c.time ? `\n\n${tr(lang, 'time')}: ${c.time}` : ''
      text = `${chat(lang, 'feeIntro', { name: c.name })}\n\n${fee}${timeLine}`
      speak = `${chat(lang, 'feeIntro', { name: c.name })} ${fee}`
      simple = c.fee ?? chat(lang, 'feeUnknown')
      break
    }
    case 'office': {
      const portal = (doc.stateLevel ? statePortal(stateId) : undefined) ?? doc.portals[0]
      const portalLine = portal ? `\n\n${portal.label}\n${portal.url}` : ''
      text = `${chat(lang, 'officeIntro', { name: c.name })}\n\n${c.office}${portalLine}`
      speak = `${chat(lang, 'officeIntro', { name: c.name })} ${c.office}`
      simple = c.office
      break
    }
    case 'track': {
      text = `${chat(lang, 'trackIntro', { name: c.name })}\n\n${c.tracking
        .map((d) => `• ${d}`)
        .join('\n')}`
      speak = `${chat(lang, 'trackIntro', { name: c.name })} ${c.tracking.join('. ')}`
      simple = c.tracking[0]
      break
    }
    case 'purpose':
    default: {
      text = `${chat(lang, 'purposeIntro', { name: c.name })}\n\n${c.what}\n\n${chat(
        lang,
        'purposeExtra',
      )}\n\n${c.purpose.map((p) => `• ${p}`).join('\n')}`
      speak = `${c.what} ${c.purpose.join('. ')}`
      simple = c.what
      break
    }
  }

  return {
    messages: [assistant(text, speak, { simple, docId: doc.id, chips: topicChips(lang) })],
    state: { docId: doc.id, stateId, hasAadhaar: null, pending: null },
  }
}

/** Main turn handler: takes what the user said and returns the next messages. */
export function respond(input: string, state: DialogState, lang: Lang): Reply {
  const p = parse(input)
  const s: DialogState = { ...state }

  if (p.repeat) return { messages: [], state: s, action: 'repeat' }
  if (p.simpler) return { messages: [], state: s, action: 'simpler' }

  if (p.help) {
    return {
      messages: [assistant(chat(lang, 'helpAnswer'), chat(lang, 'helpAnswer'))],
      state: s,
    }
  }

  // 1. A document was named (or tapped).
  if (p.doc) {
    const doc = DOC_BY_ID[p.doc]
    s.docId = p.doc
    if (p.stateId) s.stateId = p.stateId
    if (p.topic) {
      const reply = answerTopic(lang, doc, p.topic, s.stateId)
      return {
        messages: reply.messages,
        state: { ...reply.state, stateId: s.stateId, hasAadhaar: s.hasAadhaar },
      }
    }
    const ack =
      s.hasAadhaar === true
        ? chat(lang, 'ackYes')
        : s.hasAadhaar === false
          ? chat(lang, 'ackNo')
          : undefined
    return nextStep(lang, s, ack)
  }

  // 2. A state was named.
  if (p.stateId) {
    s.stateId = p.stateId
    if (!s.docId) {
      const msg = assistant(chat(lang, 'askDoc'), chat(lang, 'askDoc'), { chips: docChips(lang) })
      return { messages: [msg], state: { ...s, pending: 'doc' } }
    }
    return nextStep(lang, s)
  }

  // 3. Yes / no answers.
  if (p.yes || p.no) {
    if (s.pending === 'aadhaar' && s.docId) {
      s.hasAadhaar = p.yes
      const ack = p.yes ? chat(lang, 'ackYes') : chat(lang, 'ackNo')
      return nextStep(lang, s, ack)
    }
    if (s.pending === 'state') {
      const msg = assistant(chat(lang, 'stateUnknown'), chat(lang, 'stateUnknown'), {
        chips: stateChips(lang),
      })
      return { messages: [msg], state: s }
    }
    const msg = assistant(chat(lang, 'fallback'), chat(lang, 'fallback'), { chips: docChips(lang) })
    return { messages: [msg], state: s }
  }

  // 4. A follow-up question about the current document.
  if (p.topic) {
    if (s.docId) {
      const reply = answerTopic(lang, DOC_BY_ID[s.docId], p.topic, s.stateId)
      return {
        messages: reply.messages,
        state: { ...s, pending: null, hasAadhaar: s.hasAadhaar, stateId: s.stateId },
      }
    }
    const msg = assistant(chat(lang, 'noDocYet'), chat(lang, 'noDocYet'), { chips: docChips(lang) })
    return { messages: [msg], state: { ...s, pending: 'doc' } }
  }

  // 5. A greeting starts the conversation again.
  if (p.greeting) {
    const msg = assistant(chat(lang, 'welcome'), chat(lang, 'welcome'), { chips: docChips(lang) })
    return { messages: [msg], state: { ...s, pending: 'doc' } }
  }

  if (s.pending === 'state') {
    const msg = assistant(chat(lang, 'stateUnknown'), chat(lang, 'stateUnknown'), {
      chips: stateChips(lang),
    })
    return { messages: [msg], state: s }
  }

  const msg = assistant(chat(lang, 'fallback'), chat(lang, 'fallback'), {
    chips: docChips(lang),
  })
  return { messages: [msg], state: s }
}

/** Convenience for other screens: a spoken summary of a whole guide. */
export function guideSpeech(lang: Lang, docId: DocId): string {
  const doc = DOC_BY_ID[docId]
  const c = doc.content[lang]
  return [
    c.name,
    c.what,
    chat(lang, 'docsIntro', { name: c.name }),
    c.docs.join('. '),
    chat(lang, 'hereAreSteps', { name: c.name }),
    c.steps.map((s, i) => `${chat(lang, 'stepPrefix', { n: i + 1 })}${s}`).join('. '),
    c.fee ?? chat(lang, 'feeUnknown'),
    c.office,
  ].join('. ')
}
