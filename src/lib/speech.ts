import { sameLanguage, speechCode } from '../i18n/languages'
import type { Lang } from '../types'

/* The Web Speech API is not in the standard DOM typings, so we use the
   minimal shape we need and keep everything in one place. */
type AnyRec = any

let activeRecognition: AnyRec | null = null

export function recognitionAvailable(): boolean {
  if (typeof window === 'undefined') return false
  const w = window as any
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition)
}

export function synthesisAvailable(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

export interface ListenOptions {
  lang: Lang
  onInterim?: (text: string) => void
  onFinal: (text: string) => void
  onError?: (code: string) => void
  onEnd?: () => void
}

/**
 * Starts one-shot speech recognition. Returns a stop function.
 * Only the first final result is delivered, which keeps the conversation
 * turn-based and avoids duplicate messages.
 */
export function startListening(opts: ListenOptions): () => void {
  const w = window as any
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition
  if (!Ctor) {
    opts.onError?.('unsupported')
    return () => {}
  }

  stopListening()

  const rec: AnyRec = new Ctor()
  rec.lang = speechCode(opts.lang)
  rec.interimResults = true
  rec.continuous = false
  rec.maxAlternatives = 1

  let delivered = false
  let finalText = ''

  rec.onresult = (event: AnyRec) => {
    let interim = ''
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const result = event.results[i]
      const transcript = result[0]?.transcript ?? ''
      if (result.isFinal) finalText += `${transcript} `
      else interim += transcript
    }
    if (interim) opts.onInterim?.(interim)
    const clean = finalText.trim()
    if (clean && !delivered) {
      delivered = true
      opts.onFinal(clean)
    }
  }

  rec.onerror = (event: AnyRec) => {
    opts.onError?.(String(event?.error ?? 'error'))
  }

  rec.onend = () => {
    if (activeRecognition === rec) activeRecognition = null
    opts.onEnd?.()
  }

  try {
    rec.start()
    activeRecognition = rec
  } catch {
    opts.onError?.('start-failed')
  }

  return stopListening
}

export function stopListening(): void {
  if (activeRecognition) {
    try {
      activeRecognition.stop()
    } catch {
      /* ignore */
    }
    activeRecognition = null
  }
}

/* ------------------------------- speaking ------------------------------- */

let cachedVoices: SpeechSynthesisVoice[] = []

function refreshVoices(): void {
  if (!synthesisAvailable()) return
  const voices = window.speechSynthesis.getVoices()
  if (voices.length) cachedVoices = voices
}

if (typeof window !== 'undefined' && synthesisAvailable()) {
  refreshVoices()
  window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoices)
}

export function pickVoice(lang: Lang): SpeechSynthesisVoice | undefined {
  if (!synthesisAvailable()) return undefined
  if (!cachedVoices.length) refreshVoices()
  const tag = speechCode(lang)
  return (
    cachedVoices.find((v) => v.lang.toLowerCase() === tag.toLowerCase()) ??
    cachedVoices.find((v) => sameLanguage(v.lang, tag)) ??
    undefined
  )
}

/** True when the device has a voice for this language. */
export function hasVoiceFor(lang: Lang): boolean {
  return Boolean(pickVoice(lang))
}

export interface SpeakOptions {
  rate?: number
  onStart?: () => void
  onEnd?: () => void
}

export function speak(text: string, lang: Lang, opts: SpeakOptions = {}): void {
  if (!synthesisAvailable() || !text.trim()) {
    opts.onEnd?.()
    return
  }
  const synth = window.speechSynthesis
  synth.cancel()
  const utter = new SpeechSynthesisUtterance(text)
  utter.lang = speechCode(lang)
  const voice = pickVoice(lang)
  if (voice) utter.voice = voice
  utter.rate = opts.rate ?? 0.92
  utter.pitch = 1
  utter.onstart = () => opts.onStart?.()
  utter.onend = () => opts.onEnd?.()
  utter.onerror = () => opts.onEnd?.()
  synth.speak(utter)
}

export function stopSpeaking(): void {
  if (synthesisAvailable()) window.speechSynthesis.cancel()
}
