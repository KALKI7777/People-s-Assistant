import type { Lang, StateInfo } from '../types'

/**
 * States that can be picked in the prototype. Portal links were checked on
 * 2026-11-29 and are only shown when they responded.
 */
export const STATES: StateInfo[] = [
  {
    id: 'ap',
    name: {
      te: 'ఆంధ్రప్రదేశ్',
      hi: 'आंध्र प्रदेश',
      ta: 'ஆந்திரப் பிரதேசம்',
      kn: 'ಆಂಧ್ರ ಪ್ರದೇಶ',
      ml: 'ആന്ധ്രാപ്രദേശ്',
      en: 'Andhra Pradesh',
    },
    portal: { label: 'AP MeeSeva', url: 'https://ap.meeseva.gov.in' },
  },
  {
    id: 'ts',
    name: {
      te: 'తెలంగాణ',
      hi: 'तेलंगाना',
      ta: 'தெலங்கானா',
      kn: 'ತೆಲಂಗಾಣ',
      ml: 'തെലങ്കാന',
      en: 'Telangana',
    },
    portal: { label: 'telangana.gov.in', url: 'https://www.telangana.gov.in' },
  },
  {
    id: 'tn',
    name: {
      te: 'తమిళనాడు',
      hi: 'तमिलनाडु',
      ta: 'தமிழ்நாடு',
      kn: 'ತಮಿಳುನಾಡು',
      ml: 'തമിഴ്നാട്',
      en: 'Tamil Nadu',
    },
    portal: { label: 'TN e-Sevai', url: 'https://tnesevai.tn.gov.in' },
  },
  {
    id: 'ka',
    name: {
      te: 'కర్ణాటక',
      hi: 'कर्नाटक',
      ta: 'கர்நாடகா',
      kn: 'ಕರ್ನಾಟಕ',
      ml: 'കർണാടക',
      en: 'Karnataka',
    },
    portal: { label: 'Seva Sindhu', url: 'https://sevasindhu.karnataka.gov.in' },
  },
  {
    id: 'kl',
    name: {
      te: 'కేరళ',
      hi: 'केरल',
      ta: 'கேரளா',
      kn: 'ಕೇರಳ',
      ml: 'കേരളം',
      en: 'Kerala',
    },
    portal: { label: 'Kerala e-District', url: 'https://edistrict.kerala.gov.in' },
  },
  { id: 'mh', name: { en: 'Maharashtra' } },
  { id: 'dl', name: { en: 'Delhi' } },
  { id: 'up', name: { en: 'Uttar Pradesh' } },
  { id: 'wb', name: { en: 'West Bengal' } },
  { id: 'gj', name: { en: 'Gujarat' } },
  { id: 'rj', name: { en: 'Rajasthan' } },
  { id: 'mp', name: { en: 'Madhya Pradesh' } },
  { id: 'br', name: { en: 'Bihar' } },
  { id: 'od', name: { en: 'Odisha' } },
  { id: 'pb', name: { en: 'Punjab' } },
  { id: 'other', name: { en: 'Other state' } },
]

export const STATE_BY_ID: Record<string, StateInfo> = STATES.reduce(
  (acc, s) => ({ ...acc, [s.id]: s }),
  {} as Record<string, StateInfo>,
)

export function stateName(id: string | null, lang: Lang): string {
  if (!id) return ''
  const s = STATE_BY_ID[id]
  if (!s) return ''
  return s.name[lang] ?? s.name.en ?? ''
}

export function statePortal(id: string | null) {
  if (!id) return undefined
  return STATE_BY_ID[id]?.portal
}
