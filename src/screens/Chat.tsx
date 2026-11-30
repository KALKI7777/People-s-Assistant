import { useEffect, useRef, useState } from 'react'
import { ChatBubble } from '../components/ChatBubble'
import { Header } from '../components/Header'
import { CloseIcon, MicIcon, SettingsIcon, SparkIcon, SpeakerIcon, StopIcon } from '../components/Icons'
import { MicButton } from '../components/MicButton'
import { DOC_BY_ID } from '../i18n/documents'
import { tr } from '../i18n/ui'
import { useChat } from '../lib/chatStore'
import { navigate } from '../lib/router'
import { useStore } from '../lib/store'
import { useVoice } from '../lib/useVoice'
import type { DocId, Lang } from '../types'

export function Chat({ docId }: { docId: DocId | null }) {
  const { profile } = useStore()
  const lang: Lang = profile.lang ?? 'en'
  const chat = useChat()
  const [typing, setTyping] = useState(false)
  const [draft, setDraft] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const endRef = useRef<HTMLDivElement>(null)

  const voice = useVoice({
    lang,
    onFinal: (text) => chat.send(text),
  })

  // Ask about the document the user came from, once.
  useEffect(() => {
    if (!docId) return
    const already = chat.messages.some((m) => m.docId === docId)
    if (!already) chat.askAbout(docId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [docId])

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' })
  }, [chat.messages.length, voice.interim])

  useEffect(() => {
    if (typing) inputRef.current?.focus()
  }, [typing])

  const contextDoc =
    docId ?? [...chat.messages].reverse().find((m) => m.docId)?.docId ?? null

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!draft.trim()) return
    chat.send(draft)
    setDraft('')
  }

  return (
    <div className="chat-screen">
      <Header
        title={tr(lang, 'chatTitle')}
        subtitle={contextDoc ? DOC_BY_ID[contextDoc].content[lang].name : undefined}
        backTo="#/"
        right={
          chat.speaking ? (
            <button
              type="button"
              className="icon-btn icon-btn--accent"
              onClick={chat.stopVoice}
              aria-label={tr(lang, 'stopVoice')}
            >
              <StopIcon size={20} />
            </button>
          ) : (
            <button
              type="button"
              className="icon-btn"
              onClick={() => navigate('/settings')}
              aria-label={tr(lang, 'settings')}
            >
              <SettingsIcon size={21} />
            </button>
          )
        }
      />

      <p className="demo-strip">{tr(lang, 'demoBanner')}</p>

      <div className="chat-scroll">
        <div className="chat-inner">
          {chat.messages.map((msg) => (
            <ChatBubble
              key={msg.id}
              msg={msg}
              lang={lang}
              onSpeak={chat.speakMsg}
              onPickChip={(chip) => chat.send(chip.value, chip.label)}
              speaking={chat.speakingId === msg.id}
            />
          ))}
          {voice.listening ? (
            <div className="bubble-row bubble-row--user">
              <div className="bubble bubble--user bubble--ghost">
                {voice.interim || tr(lang, 'listening')}
              </div>
            </div>
          ) : null}
          {chat.modelStatus ? (
            <div className="bubble-row bubble-row--assistant">
              <span className="bubble-avatar" aria-hidden="true">
                <SparkIcon size={18} />
              </span>
              <div className="bubble bubble--assistant bubble--ghost" aria-live="polite">
                {chat.modelStatus === 'loading'
                  ? `${tr(lang, 'modelDownloading')} ${Math.round(chat.modelProgress * 100)}%`
                  : tr(lang, 'modelThinking')}
              </div>
            </div>
          ) : null}
          <div ref={endRef} />
        </div>
      </div>

      {voice.error ? (
        <div className="inline-alert" role="alert">
          <span>{tr(lang, voice.error)}</span>
          <button
            type="button"
            className="icon-btn icon-btn--small"
            onClick={voice.clearError}
            aria-label={tr(lang, 'close')}
          >
            <CloseIcon size={18} />
          </button>
        </div>
      ) : null}

      <div className="composer">
        <div className="composer-tools">
          <button
            type="button"
            className="tool-btn"
            onClick={() => chat.send('repeat')}
            disabled={!chat.lastAssistant}
          >
            <SpeakerIcon size={16} />
            {tr(lang, 'repeat')}
          </button>
          <button
            type="button"
            className="tool-btn"
            onClick={() => chat.send('simpler')}
            disabled={!chat.lastAssistant}
          >
            {tr(lang, 'simpler')}
          </button>
          <button
            type="button"
            className="tool-btn"
            onClick={() => {
              if (chat.modelStatus) return
              if (draft.trim()) {
                chat.askModel(draft)
                setDraft('')
              } else if (chat.lastAssistant) {
                chat.askModel(chat.lastAssistant.text)
              }
            }}
            disabled={chat.modelStatus !== null || (!draft.trim() && !chat.lastAssistant)}
          >
            <SparkIcon size={16} />
            {tr(lang, 'askModel')}
          </button>
          {chat.speaking ? (
            <button type="button" className="tool-btn tool-btn--stop" onClick={chat.stopVoice}>
              <StopIcon size={14} />
              {tr(lang, 'stopVoice')}
            </button>
          ) : null}
        </div>

        {typing ? (
          <form className="type-form" onSubmit={submit}>
            <input
              ref={inputRef}
              className="type-input"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={tr(lang, 'typeHere')}
              aria-label={tr(lang, 'typeHere')}
              enterKeyHint="send"
              autoComplete="off"
            />
            <button
              type="submit"
              className="send-btn"
              disabled={!draft.trim()}
              aria-label={tr(lang, 'send')}
            >
              {tr(lang, 'send')}
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setTyping(false)}
              aria-label={tr(lang, 'tapToSpeak')}
            >
              <MicIcon size={22} />
            </button>
          </form>
        ) : (
          <div className="composer-voice">
            <MicButton
              size="md"
              listening={voice.listening}
              onClick={voice.toggle}
              label={voice.listening ? tr(lang, 'tapToStop') : tr(lang, 'tapToSpeak')}
              hideLabel
            />
            <button type="button" className="link-btn" onClick={() => setTyping(true)}>
              {tr(lang, 'typeHere')}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
