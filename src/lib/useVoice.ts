import { useCallback, useRef, useState } from 'react'
import { recognitionAvailable, speak, startListening, stopListening, stopSpeaking } from './speech'
import type { Lang } from '../types'
import type { UIKey } from '../i18n/ui'

interface UseVoiceOptions {
  lang: Lang
  onFinal: (text: string) => void
}

export function useVoice({ lang, onFinal }: UseVoiceOptions) {
  const [listening, setListening] = useState(false)
  const [interim, setInterim] = useState('')
  const [error, setError] = useState<UIKey | null>(null)
  const supported = recognitionAvailable()
  const finalRef = useRef(onFinal)
  finalRef.current = onFinal

  const start = useCallback(() => {
    setError(null)
    if (!recognitionAvailable()) {
      setError('unsupported')
      return
    }
    setInterim('')
    setListening(true)
    startListening({
      lang,
      onInterim: (text) => setInterim(text),
      onFinal: (text) => {
        setInterim('')
        setListening(false)
        finalRef.current(text)
      },
      onError: (code) => {
        setListening(false)
        if (code === 'not-allowed' || code === 'service-not-allowed') setError('micDenied')
        else if (code === 'no-speech') setError('noSpeech')
        else if (code === 'unsupported') setError('unsupported')
        else setError('micError')
      },
      onEnd: () => setListening(false),
    })
  }, [lang])

  const stop = useCallback(() => {
    stopListening()
    setListening(false)
  }, [])

  const toggle = useCallback(() => {
    if (listening) stop()
    else start()
  }, [listening, start, stop])

  return { listening, interim, error, supported, start, stop, toggle, clearError: () => setError(null) }
}

export function useSpeech() {
  const [speaking, setSpeaking] = useState(false)
  const [speakingId, setSpeakingId] = useState<string | null>(null)
  const token = useRef(0)

  const say = useCallback((text: string, lang: Lang, rate: number, id: string | null = null) => {
    token.current += 1
    const myToken = token.current
    setSpeaking(true)
    setSpeakingId(id)
    speak(text, lang, {
      rate,
      onEnd: () => {
        if (token.current === myToken) {
          setSpeaking(false)
          setSpeakingId(null)
        }
      },
    })
  }, [])

  const stop = useCallback(() => {
    token.current += 1
    stopSpeaking()
    setSpeaking(false)
    setSpeakingId(null)
  }, [])

  return { speaking, speakingId, say, stop }
}
