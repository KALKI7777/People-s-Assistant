import { STATES } from '../i18n/states'
import type { DocId } from '../types'

export type Topic = 'docs' | 'steps' | 'fee' | 'office' | 'track' | 'purpose'

export interface Parse {
  doc?: DocId
  stateId?: string
  yes: boolean
  no: boolean
  topic?: Topic
  repeat: boolean
  simpler: boolean
  help: boolean
  greeting: boolean
  /** True when at least one meaningful signal was found. */
  matched: boolean
}

const DOC_KEYWORDS: Record<DocId, string[]> = {
  aadhaar: [
    'aadhaar',
    'aadhar',
    'adhar',
    'uidai',
    'आधार',
    'ఆధార్',
    'ஆதார்',
    'ಆಧಾರ್',
    'ആധാർ',
  ],
  income: ['income', 'आय', 'ఆదాయ', 'ஆதாய', 'ஆதாயம்', 'ಆದಾಯ', 'വരുമാന', 'வருமான'],
  caste: ['caste', 'jaati', 'jati', 'जाति', 'जात', 'కుల', 'జాతి', 'சாதி', 'ಜಾತಿ', 'ജാതി'],
  ration: ['ration', 'rashan', 'राशन', 'రేషన్', 'రేషన', 'ரேஷன்', 'ರೇಷನ್', 'റേഷൻ'],
  residence: [
    'residence',
    'domicile',
    'निवास',
    'డొమిసైల్',
    'నివాస',
    'வசிப்பிட',
    'டோமிசைல்',
    'ನಿವಾಸ',
    'ಡೊಮಿಸೈಲ್',
    'താമസ',
    'ഡോമിസൈൽ',
  ],
  birth: ['birth', 'janm', 'जन्म', 'జనన', 'பிறப்ப', 'ಜನನ', 'ജനന'],
}

const STATE_KEYWORDS: Record<string, string[]> = {
  ap: ['andhra', 'andhra pradesh', 'ఆంధ్ర', 'ఆంధ్రప్రదేశ్', 'आंध्र', 'ஆந்திர', 'ಆಂಧ್ರ', 'ആന്ധ്ര', 'ap'],
  ts: ['telangana', 'తెలంగాణ', 'तेलंगाना', 'தெலங்கானா', 'ತೆಲಂಗಾಣ', 'തെലങ്കാന', 'ts'],
  tn: ['tamil nadu', 'tamilnadu', 'தமிழ்நாடு', 'तमिलनाडु', 'ತಮಿಳುನಾಡು', 'തമിഴ്നാട്', 'తమిళనాడు', 'tn'],
  ka: ['karnataka', 'ಕರ್ನಾಟಕ', 'कर्नाटक', 'கர்நாடக', 'കർണാടക', 'కర్ణాటక', 'ka'],
  kl: ['kerala', 'കേരള', 'केरल', 'கேரள', 'ಕೇರಳ', 'కేరళ', 'kl'],
  mh: ['maharashtra', 'महाराष्ट्र', 'మహారాష్ట్ర', 'மகாராஷ்டிரா', 'ಮಹಾರಾಷ್ಟ್ರ', 'മഹാരാഷ്ട്ര'],
  dl: ['delhi', 'दिल्ली', 'ఢిల్లీ', 'டெல்லி', 'ದೆಹಲಿ', 'ഡൽഹി'],
  up: ['uttar pradesh', 'उत्तर प्रदेश', 'ఉత్తర ప్రదేశ్', 'உத்தர பிரதேசம்', 'ಉತ್ತರ ಪ್ರದೇಶ', 'ഉത്തർപ്രദേശ്'],
  wb: ['west bengal', 'पश्चिम बंगाल', 'పశ్చిమ బెంగాల్', 'மேற்கு வங்கம்', 'ಪಶ್ಚಿಮ ಬಂಗಾಳ', 'പശ്ചിമ ബംഗാൾ'],
  gj: ['gujarat', 'गुजरात', 'గుజరాత్', 'குஜராத்', 'ಗುಜರಾತ್', 'ഗുജറാത്ത്'],
  rj: ['rajasthan', 'राजस्थान', 'రాజస్థాన్', 'ராஜஸ்தான்', 'ರಾಜಸ್ಥಾನ', 'രാജസ്ഥാൻ'],
  mp: ['madhya pradesh', 'मध्य प्रदेश', 'మధ్య ప్రదేశ్', 'மத்திய பிரதேசம்', 'ಮಧ್ಯ ಪ್ರದೇಶ', 'മധ്യപ്രദേശ്'],
  br: ['bihar', 'बिहार', 'బీహార్', 'பீகார்', 'ಬಿಹಾರ', 'ബീഹാർ'],
  od: ['odisha', 'orissa', 'ओडिशा', 'ఒడిశా', 'ஒடிசா', 'ಒಡಿಶಾ', 'ഒഡീഷ'],
  pb: ['punjab', 'पंजाब', 'పంజాబ్', 'பஞ்சாப்', 'ಪಂಜಾಬ್', 'പഞ്ചാബ്'],
  other: ['other state', 'other', 'अन्य', 'इतर', 'వేరే', 'மற்ற', 'ಬೇರೆ', 'മറ്റ'],
}

const TOPIC_KEYWORDS: Record<Topic, string[]> = {
  docs: [
    'document',
    'documents',
    'paper',
    'papers',
    'kagaz',
    'कागज',
    'दस्तावेज',
    'పత్రాలు',
    'పత్రం',
    'ஆவண',
    'ದಾಖಲೆ',
    'രേഖ',
    'what do i need',
  ],
  steps: [
    'step',
    'steps',
    'how to apply',
    'apply',
    'process',
    'procedure',
    'कैसे',
    'प्रक्रिया',
    'ఎలా',
    'దరఖాస్తు',
    'எப்படி',
    'விண்ணப்ப',
    'ಹೇಗೆ',
    'ಅರ್ಜಿ',
    'എങ്ങനെ',
    'അപേക്ഷ',
  ],
  fee: ['fee', 'fees', 'cost', 'price', 'charge', 'शुल्क', 'फीस', 'ఫీజు', 'கட்டணம்', 'ಶುಲ್ಕ', 'ഫീസ്', 'how much'],
  office: [
    'office',
    'where',
    'portal',
    'website',
    'kahan',
    'कहाँ',
    'कहां',
    'कार्यालय',
    'ఎక్కడ',
    'కార్యాలయం',
    'எங்கே',
    'அலுவலகம்',
    'ಎಲ್ಲಿ',
    'ಕಚೇರಿ',
    'എവിടെ',
    'ഓഫീസ്',
  ],
  track: [
    'track',
    'status',
    'स्थिति',
    'ట్రాక్',
    'స్థితి',
    'நிலை',
    'ಸ್ಥಿತಿ',
    'സ്ഥിതി',
    'application number',
    'acknowledgement',
  ],
  purpose: ['why', 'what is it', 'used for', 'use', 'benefit', 'क्यों', 'ఎందుకు', 'எதற்கு', 'ಏಕೆ', 'എന്തിന'],
}

const YES = [
  'yes',
  'yeah',
  'yep',
  'haan',
  'han',
  'avunu',
  'aama',
  'ஆம்',
  'ஆமாம்',
  'हाँ',
  'हां',
  'అవును',
  'ಹೌದು',
  'അതെ',
  'ഉണ്ട്',
  'உண்டு',
  'ఉంది',
  'ಇದೆ',
  'ഉണ്ട',
  'i have',
  'have it',
]

const NO = [
  'no',
  'nah',
  'nope',
  'nahi',
  'nhi',
  'ledu',
  'illa',
  'illai',
  'नहीं',
  'नही',
  'లేదు',
  'இல்லை',
  'ಇಲ್ಲ',
  'ഇല്ല',
  'don t have',
  'do not have',
  'dont have',
  'nahi hai',
  'नहीं है',
]

const REPEAT = [
  'repeat',
  'again',
  'pardon',
  'say again',
  'what did you say',
  'फिर',
  'दोबारा',
  'మళ్ళీ',
  'మరలా',
  'மீண்டும்',
  'ಮತ್ತೆ',
  'വീണ്ടും',
]

const SIMPLER = [
  'simple',
  'simpler',
  'easy',
  'easier',
  'samajh',
  'understand',
  'समझ',
  'आसान',
  'सरल',
  'సులభ',
  'అర్థం',
  'எளித',
  'புரிய',
  'ಸರಳ',
  'എളുപ്പ',
  'ലളിത',
]

const HELP = ['help', 'madad', 'मदद', 'సహాయ', 'உதவி', 'ಸಹಾಯ', 'സഹായ', 'how to use']

const GREETING = [
  'hello',
  'hi',
  'hey',
  'namaste',
  'namaskar',
  'नमस्ते',
  'నమస్తే',
  'నమస్కారం',
  'வணக்கம்',
  'ನಮಸ್ಕಾರ',
  'നമസ്കാരം',
]

const LATIN_WORD = /^[a-z0-9]+$/

function normalise(input: string): string {
  return input
    .toLowerCase()
    .replace(/[.,!?;:"'()[\]{}।]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function buildMatcher(input: string) {
  const text = normalise(input)
  const words = text ? text.split(' ') : []
  return (keyword: string): boolean => {
    const key = keyword.toLowerCase()
    if (LATIN_WORD.test(key)) {
      // Latin keywords must match a whole word (or a word start for longer
      // words) so that "no" does not match "north".
      return words.some((w) => w === key || (key.length > 3 && w.startsWith(key)))
    }
    return text.includes(key)
  }
}

/** Extracts every signal we understand from one spoken/typed sentence. */
export function parse(input: string): Parse {
  const has = buildMatcher(input)
  const result: Parse = {
    yes: false,
    no: false,
    repeat: false,
    simpler: false,
    help: false,
    greeting: false,
    matched: false,
  }

  for (const [id, keywords] of Object.entries(DOC_KEYWORDS)) {
    if (keywords.some(has)) {
      result.doc = id as DocId
      result.matched = true
      break
    }
  }

  // Only check states we actually offer.
  const knownStates = new Set(STATES.map((s) => s.id))
  for (const [id, keywords] of Object.entries(STATE_KEYWORDS)) {
    if (!knownStates.has(id)) continue
    if (keywords.some(has)) {
      result.stateId = id
      result.matched = true
      break
    }
  }

  for (const [topic, keywords] of Object.entries(TOPIC_KEYWORDS)) {
    if (keywords.some(has)) {
      result.topic = topic as Topic
      result.matched = true
      break
    }
  }

  result.yes = YES.some(has)
  result.no = NO.some(has)
  if (result.yes || result.no) result.matched = true
  result.repeat = REPEAT.some(has)
  result.simpler = SIMPLER.some(has)
  result.help = HELP.some(has)
  result.greeting = GREETING.some(has)
  if (result.repeat || result.simpler || result.help || result.greeting) result.matched = true

  // "Yes" wins over "no" only when no negation keyword was found at all;
  // otherwise a sentence like "no, I don't have" stays negative.
  if (result.no) result.yes = false

  return result
}
