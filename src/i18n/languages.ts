import type { Lang, L10n } from '../types'

export interface LangMeta {
  code: Lang
  native: string
  english: string
  /** BCP-47 tag used for speech recognition and speech synthesis. */
  speech: string
  /** Short greeting spoken when the user previews the language. */
  sample: string
}

export const LANGUAGES: LangMeta[] = [
  {
    code: 'te',
    native: 'తెలుగు',
    english: 'Telugu',
    speech: 'te-IN',
    sample: 'నమస్తే! నేను మీ సహాయకుడిని. మీకు ఏ సహాయం కావాలి?',
  },
  {
    code: 'hi',
    native: 'हिन्दी',
    english: 'Hindi',
    speech: 'hi-IN',
    sample: 'नमस्ते! मैं आपका सहायक हूँ। आपको किस चीज़ में मदद चाहिए?',
  },
  {
    code: 'ta',
    native: 'தமிழ்',
    english: 'Tamil',
    speech: 'ta-IN',
    sample: 'வணக்கம்! நான் உங்கள் உதவியாளர். உங்களுக்கு என்ன உதவி வேண்டும்?',
  },
  {
    code: 'kn',
    native: 'ಕನ್ನಡ',
    english: 'Kannada',
    speech: 'kn-IN',
    sample: 'ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ ಸಹಾಯಕ. ನಿಮಗೆ ಏನು ಸಹಾಯ ಬೇಕು?',
  },
  {
    code: 'ml',
    native: 'മലയാളം',
    english: 'Malayalam',
    speech: 'ml-IN',
    sample: 'നമസ്കാരം! ഞാൻ നിങ്ങളുടെ സഹായിയാണ്. എന്ത് സഹായം വേണം?',
  },
  {
    code: 'en',
    native: 'English',
    english: 'English',
    speech: 'en-IN',
    sample: 'Hello! I am your assistant. What help do you need today?',
  },
]

export const LANG_BY_CODE: Record<Lang, LangMeta> = LANGUAGES.reduce(
  (acc, l) => ({ ...acc, [l.code]: l }),
  {} as Record<Lang, LangMeta>,
)

export function speechCode(lang: Lang): string {
  return LANG_BY_CODE[lang].speech
}

/**
 * BCP-47 tags are long ("te-IN"). We compare only the primary subtag so that
 * a device voice labelled "te_IN" or "te" still matches.
 */
export function sameLanguage(a: string, b: string): boolean {
  return a.toLowerCase().replace('_', '-').split('-')[0] ===
    b.toLowerCase().replace('_', '-').split('-')[0]
}

export const LANG_NAMES: L10n = {
  te: 'తెలుగు',
  hi: 'हिन्दी',
  ta: 'தமிழ்',
  kn: 'ಕನ್ನಡ',
  ml: 'മലയാളം',
  en: 'English',
}
