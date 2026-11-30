import { DocCard } from '../components/DocCard'
import { InfoIcon, SettingsIcon, SpeakerIcon } from '../components/Icons'
import { MicButton } from '../components/MicButton'
import { DOCS } from '../i18n/documents'
import { LANG_BY_CODE } from '../i18n/languages'
import { tr } from '../i18n/ui'
import { useChat } from '../lib/chatStore'
import { navigate } from '../lib/router'
import { progressFor, useStore } from '../lib/store'
import { statusLabel } from '../lib/status'
import { useVoice } from '../lib/useVoice'
import type { Lang } from '../types'

export function Home() {
  const { profile, apps, checklist } = useStore()
  const lang: Lang = profile.lang ?? 'en'
  const { send } = useChat()

  const voice = useVoice({
    lang,
    onFinal: (text) => {
      send(text)
      navigate('/chat')
    },
  })

  const latest = apps[0]

  return (
    <div className="screen-body home">
      <header className="home-top">
        <div className="home-head-row">
          <p className="home-greeting" lang={lang}>
            {tr(lang, 'homeGreeting')} 🙏
          </p>
          <div className="home-actions">
            <button
              type="button"
              className="pill-btn"
              onClick={() => navigate('/settings')}
              aria-label={tr(lang, 'language')}
            >
              <SpeakerIcon size={16} />
              <span lang={lang}>{LANG_BY_CODE[lang].native}</span>
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => navigate('/settings')}
              aria-label={tr(lang, 'settings')}
            >
              <SettingsIcon size={22} />
            </button>
          </div>
        </div>
        <h1 className="home-title" lang={lang}>
          {tr(lang, 'homeSub')}
        </h1>
      </header>

      <section className="voice-card" aria-labelledby="voice-heading">
        <h2 id="voice-heading" className="sr-only">
          {tr(lang, 'tapToSpeak')}
        </h2>
        <MicButton
          listening={voice.listening}
          onClick={voice.toggle}
          label={voice.listening ? tr(lang, 'tapToStop') : tr(lang, 'tapToSpeak')}
        />
        <div className="voice-status" aria-live="polite">
          {voice.listening ? (
            <p className="voice-interim">
              {voice.interim || tr(lang, 'listening')}
            </p>
          ) : null}
          {voice.error ? <p className="voice-error">{tr(lang, voice.error)}</p> : null}
          {!voice.supported ? <p className="voice-note">{tr(lang, 'unsupported')}</p> : null}
        </div>
      </section>

      <section aria-labelledby="docs-heading">
        <div className="section-head">
          <h2 id="docs-heading" className="section-title">
            {tr(lang, 'popularDocs')}
          </h2>
        </div>
        <div className="doc-grid">
          {DOCS.map((doc) => (
            <DocCard
              key={doc.id}
              docId={doc.id}
              lang={lang}
              compact
              progress={
                (checklist[doc.id]?.length ?? 0) > 0
                  ? progressFor(doc.id, checklist[doc.id] ?? [])
                  : undefined
              }
            />
          ))}
        </div>
      </section>

      <section aria-labelledby="apps-heading">
        <div className="section-head">
          <h2 id="apps-heading" className="section-title">
            {tr(lang, 'myApps')}
          </h2>
          {apps.length > 0 ? (
            <a className="text-link" href="#/apps">
              {tr(lang, 'seeAll')}
            </a>
          ) : null}
        </div>
        {latest ? (
          <a className="recent-app" href="#/apps">
            <span className="recent-app-icon" aria-hidden="true">
              {DOCS.find((d) => d.id === latest.docId)?.icon}
            </span>
            <span className="recent-app-body">
              <span className="recent-app-name">
                {DOCS.find((d) => d.id === latest.docId)?.content[lang].name}
              </span>
              <span className="recent-app-status">{statusLabel(lang, latest.status)}</span>
            </span>
            <span className="recent-app-progress">
              {progressFor(latest.docId, latest.done)}%
            </span>
          </a>
        ) : (
          <p className="empty-line">{tr(lang, 'noAppsYet')}</p>
        )}
      </section>

      <section className="help-card">
        <div className="help-card-head">
          <InfoIcon size={18} />
          <h2 className="card-title">{tr(lang, 'howToUse')}</h2>
        </div>
        <p className="card-note">{tr(lang, 'voiceNote')}</p>
        <p className="card-note card-note--muted">{tr(lang, 'demoBanner')}</p>
      </section>
    </div>
  )
}
