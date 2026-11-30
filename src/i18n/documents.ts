import type { DocId, DocMeta } from '../types'
import { aadhaar } from './content/aadhaar'
import { income } from './content/income'
import { caste } from './content/caste'
import { ration } from './content/ration'
import { residence } from './content/residence'
import { birth } from './content/birth'

export const DOCS: DocMeta[] = [
  {
    id: 'aadhaar',
    icon: '🆔',
    tone: 'blue',
    stateLevel: false,
    portals: [
      { label: 'uidai.gov.in', url: 'https://uidai.gov.in' },
      { label: 'myaadhaar.uidai.gov.in', url: 'https://myaadhaar.uidai.gov.in' },
    ],
    content: aadhaar,
  },
  {
    id: 'income',
    icon: '💰',
    tone: 'amber',
    stateLevel: true,
    portals: [{ label: 'india.gov.in', url: 'https://www.india.gov.in' }],
    content: income,
  },
  {
    id: 'caste',
    icon: '📜',
    tone: 'violet',
    stateLevel: true,
    portals: [{ label: 'india.gov.in', url: 'https://www.india.gov.in' }],
    content: caste,
  },
  {
    id: 'ration',
    icon: '🌾',
    tone: 'green',
    stateLevel: true,
    portals: [
      { label: 'nfsa.gov.in', url: 'https://nfsa.gov.in' },
      { label: 'india.gov.in', url: 'https://www.india.gov.in' },
    ],
    content: ration,
  },
  {
    id: 'residence',
    icon: '🏠',
    tone: 'teal',
    stateLevel: true,
    portals: [{ label: 'india.gov.in', url: 'https://www.india.gov.in' }],
    content: residence,
  },
  {
    id: 'birth',
    icon: '👶',
    tone: 'pink',
    stateLevel: false,
    portals: [{ label: 'crsorgi.gov.in', url: 'https://crsorgi.gov.in' }],
    content: birth,
  },
]

export const DOC_IDS: DocId[] = DOCS.map((d) => d.id)

export const DOC_BY_ID: Record<DocId, DocMeta> = DOCS.reduce(
  (acc, d) => ({ ...acc, [d.id]: d }),
  {} as Record<DocId, DocMeta>,
)

export function isDocId(value: string): value is DocId {
  return DOC_IDS.includes(value as DocId)
}
