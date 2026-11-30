import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { chat } from '../i18n/chat'
import { DOC_BY_ID } from '../i18n/documents'
import { tr } from '../i18n/ui'
import type { DocId, Lang } from '../types'
import { EMPTY_STATE, respond, userMessage, welcome } from './dialog'
import type { DialogState, Msg } from './dialog'
import { useStore } from './store'
import { generate, isLlmLoaded, getLlmProgress, loadLlm, subscribeLlmProgress } from './llm'
import { useSpeech } from './useVoice'

export type ModelStatus = 'loading' | 'thinking' | null

interface ChatValue {
  messages: Msg[]
  send: (text: string, display?: string) => void
  askAbout: (docId: DocId) => void
  askModel: (prompt: string) => Promise<void>
  reset: () => void
  speakMsg: (msg: Msg) => void
  stopVoice: () => void
  speakingId: string | null
  speaking: boolean
  lastAssistant: Msg | null
  modelStatus: ModelStatus
  modelProgress: number
}

const ChatContext = createContext<ChatValue | null>(null)

export function ChatProvider({ children }: { children: ReactNode }) {
  const { profile } = useStore()
  const lang: Lang = profile.lang ?? 'en'
  const [messages, setMessages] = useState<Msg[]>([])
  const stateRef = useRef<DialogState>(EMPTY_STATE)
  const seededFor = useRef<Lang | null>(null)
  const messagesRef = useRef<Msg[]>(messages)
  const generationRef = useRef(0)
  const busyRef = useRef(false)
  const [modelStatus, setModelStatus] = useState<ModelStatus>(null)
  const [modelProgress, setModelProgress] = useState(getLlmProgress())
  const { speaking, speakingId, say, stop } = useSpeech()

  messagesRef.current = messages

  useEffect(() => subscribeLlmProgress(setModelProgress), [])

  const speakAssistant = useCallback(
    (msg: Msg | undefined) => {
      if (!msg || msg.role !== 'assistant') return
      if (!profile.voiceOn) return
      say(msg.speak, lang, profile.rate, msg.id)
    },
    [lang, profile.rate, profile.voiceOn, say],
  )

  useEffect(() => {
    if (seededFor.current === lang) return
    seededFor.current = lang
    const opening = welcome(lang)
    setMessages(opening.messages)
    stateRef.current = opening.state
  }, [lang])

  const send = useCallback(
    (text: string, display?: string) => {
      const clean = text.trim()
      if (!clean) return
      stop()
      const reply = respond(clean, stateRef.current, lang)
      stateRef.current = reply.state

      if (reply.action === 'repeat') {
        const last = [...messagesRef.current].reverse().find((m) => m.role === 'assistant')
        setMessages((prev) => [...prev, userMessage(display ?? clean)])
        if (last) say(last.speak, lang, profile.rate, last.id)
        return
      }

      if (reply.action === 'simpler') {
        const last = [...messagesRef.current].reverse().find((m) => m.role === 'assistant')
        let msg: Msg
        if (!last) {
          msg = {
            id: `simple-${Date.now()}`,
            role: 'assistant',
            text: chat(lang, 'repeatNothing'),
            speak: chat(lang, 'repeatNothing'),
          }
        } else {
          const simple = last.simple ?? last.text
          msg = {
            id: `simple-${Date.now()}`,
            role: 'assistant',
            text: simple,
            speak: simple,
            docId: last.docId,
          }
        }
        setMessages((prev) => [...prev, userMessage(display ?? clean), msg])
        say(msg.speak, lang, profile.rate, msg.id)
        return
      }

      const nextMessages = [...reply.messages]
      setMessages((prev) => [...prev, userMessage(display ?? clean), ...nextMessages])
      const last = nextMessages[nextMessages.length - 1]
      speakAssistant(last)
    },
    [lang, profile.rate, speakAssistant, stop, say],
  )

  const askModel = useCallback(
    async (prompt: string) => {
      const clean = prompt.trim()
      if (!clean || busyRef.current) return
      busyRef.current = true
      const generation = ++generationRef.current
      stop()
      setMessages((prev) => [...prev, userMessage(clean)])
      setModelStatus(isLlmLoaded() ? 'thinking' : 'loading')
      try {
        if (!isLlmLoaded()) await loadLlm()
        if (generation !== generationRef.current) return
        setModelStatus('thinking')
        const out = await generate(clean)
        if (generation !== generationRef.current) return
        const msg: Msg = { id: `llm-${Date.now()}`, role: 'assistant', text: out, speak: out }
        setMessages((prev) => [...prev, msg])
        speakAssistant(msg)
      } catch (e) {
        console.error('[llm] request failed', e)
        if (generation !== generationRef.current) return
        const text = tr(lang, 'modelFailed')
        setMessages((prev) => [
          ...prev,
          { id: `llm-err-${Date.now()}`, role: 'assistant', text, speak: text },
        ])
      } finally {
        if (generation === generationRef.current) {
          busyRef.current = false
          setModelStatus(null)
        }
      }
    },
    [lang, speakAssistant, stop],
  )

  const askAbout = useCallback(
    (docId: DocId) => {
      send(docId, DOC_BY_ID[docId].content[lang].name)
    },
    [lang, send],
  )

  const reset = useCallback(() => {
    generationRef.current += 1
    busyRef.current = false
    setModelStatus(null)
    stop()
    const opening = welcome(lang)
    setMessages(opening.messages)
    stateRef.current = opening.state
  }, [lang, stop])

  const speakMsg = useCallback(
    (msg: Msg) => {
      if (speakingId === msg.id && speaking) {
        stop()
        return
      }
      say(msg.speak, lang, profile.rate, msg.id)
    },
    [lang, profile.rate, say, speaking, speakingId, stop],
  )

  const lastAssistant = useMemo(
    () => [...messages].reverse().find((m) => m.role === 'assistant') ?? null,
    [messages],
  )

  const value = useMemo<ChatValue>(
    () => ({
      messages,
      send,
      askAbout,
      askModel,
      reset,
      speakMsg,
      stopVoice: stop,
      speakingId,
      speaking,
      lastAssistant,
      modelStatus,
      modelProgress,
    }),
    [
      messages,
      send,
      askAbout,
      askModel,
      reset,
      speakMsg,
      stop,
      speakingId,
      speaking,
      lastAssistant,
      modelStatus,
      modelProgress,
    ],
  )

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>
}

export function useChat(): ChatValue {
  const ctx = useContext(ChatContext)
  if (!ctx) throw new Error('useChat must be used inside ChatProvider')
  return ctx
}


