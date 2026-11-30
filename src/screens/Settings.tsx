import { useState } from 'react'
import { Header } from '../components/Header'
import { CheckIcon, InfoIcon, SpeakerIcon } from '../components/Icons'
import { LANGUAGES } from '../i18n/languages'
import { tr } from '../i18n/ui'
import { useStore } from '../lib/store'
import { useLlm } from '../lib/useLlm'
import { useSpeech } from '../lib/useVoice'
import type { Lang } from '../types'

const RATES: { value: number; key: 'speedSlow' | 'speedNormal' | 'speedFast' }[] = [
  { value: 0.72, key: 'speedSlow' },
  { value: 0.92, key: 'speedNormal' },
  { value: 1.15, key: 'speedFast' },
]

export function Settings() {
  const { profile, setLang, setVoiceOn, setRate, clearAll } = useStore()
  const lang: Lang = profile.lang ?? 'en'
  const [confirmClear, setConfirmClear] = useState(false)
  const { say, stop } = useSpeech()
  const llm = useLlm()

  const testVoice = () => {
    stop()
    say(LANGUAGES.find((l) => l.code === lang)?.sample ?? '', lang, profile.rate)
  }

  return (
    <div className="screen-body">
      <Header title={tr(lang, 'settingsTitle')} backTo="#/" />

      <section className="card">
        <h2 className="card-title">{tr(lang, 'language')}</h2>
        <ul className="lang-list">
          {LANGUAGES.map((meta) => {
            const active = profile.lang === meta.code
            return (
              <li key={meta.code}>
                <button
                  type="button"
                  className={`lang-row ${active ? 'is-active' : ''}`}
                  onClick={() => {
                    setLang(meta.code)
                    say(meta.sample, meta.code, profile.rate)
                  }}
                  aria-pressed={active}
                >
                  <span className="lang-row-text">
                    <span className="lang-native" lang={meta.code}>
                      {meta.native}
                    </span>
                    <span className="lang-english">{meta.english}</span>
                  </span>
                  {active ? (
                    <span className="lang-row-tick" aria-hidden="true">
                      <CheckIcon size={16} />
                    </span>
                  ) : null}
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="card">
        <div className="row-between">
          <h2 className="card-title">{tr(lang, 'voice')}</h2>
          <button
            type="button"
            role="switch"
            aria-checked={profile.voiceOn}
            className={`switch ${profile.voiceOn ? 'is-on' : ''}`}
            onClick={() => setVoiceOn(!profile.voiceOn)}
          >
            <span className="switch-knob" />
            <span className="sr-only">
              {profile.voiceOn ? tr(lang, 'voiceOn') : tr(lang, 'voiceOff')}
            </span>
          </button>
        </div>
        <p className="card-note">
          {profile.voiceOn ? tr(lang, 'voiceOn') : tr(lang, 'voiceOff')}
        </p>

        <h3 className="sub-title">{tr(lang, 'speed')}</h3>
        <div className="segmented" role="group" aria-label={tr(lang, 'speed')}>
          {RATES.map((r) => (
            <button
              key={r.key}
              type="button"
              className={`segmented-btn ${Math.abs(profile.rate - r.value) < 0.01 ? 'is-active' : ''}`}
              onClick={() => setRate(r.value)}
              aria-pressed={Math.abs(profile.rate - r.value) < 0.01}
            >
              {tr(lang, r.key)}
            </button>
          ))}
        </div>
        <button type="button" className="btn btn--ghost btn--small" onClick={testVoice}>
          <SpeakerIcon size={18} />
          {tr(lang, 'listenSample')}
        </button>
      </section>

      <section className="card card--warn">
        <h2 className="card-title">
          <InfoIcon size={18} />
          {tr(lang, 'disclaimerTitle')}
        </h2>
        <p className="card-note">{tr(lang, 'disclaimerBody')}</p>
        <p className="card-note card-note--muted">{tr(lang, 'translationsNote')}</p>
      </section>

      <section className="card">
        <h2 className="card-title">{tr(lang, 'about')}</h2>
        <p className="card-note">
          People&apos;s Assistant · prototype · v0.1 · no data leaves this device.
        </p>
      </section>

      <section className="card">
        <h2 className="card-title">{tr(lang, 'modelTitle')}</h2>
        <p className="card-note">{tr(lang, 'modelNote')}</p>
        <p className="card-note card-note--muted">
          {llm.ready
            ? tr(lang, 'modelReady')
            : llm.loading
              ? `${tr(lang, 'modelDownloading')} ${Math.round(llm.progress * 100)}%`
              : tr(lang, 'modelNotLoaded')}
        </p>
        {llm.error ? <p className="card-note card-note--warn">{tr(lang, 'modelFailed')}</p> : null}
        {!llm.ready ? (
          <button
            type="button"
            className="btn btn--primary btn--small"
            onClick={llm.load}
            disabled={llm.loading}
          >
            {llm.loading ? tr(lang, 'modelDownloading') : tr(lang, 'modelDownload')}
          </button>
        ) : null}
      </section>

      <section className="card">
        <h2 className="card-title">{tr(lang, 'clearData')}</h2>
        <p className="card-note">{tr(lang, 'clearDataHint')}</p>
        {confirmClear ? (
          <div className="btn-row">
            <button
              type="button"
              className="btn btn--danger btn--small"
              onClick={() => {
                clearAll()
                setConfirmClear(false)
              }}
            >
              {tr(lang, 'yes')}
            </button>
            <button
              type="button"
              className="btn btn--ghost btn--small"
              onClick={() => setConfirmClear(false)}
            >
              {tr(lang, 'cancel')}
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="btn btn--ghost btn--small"
            onClick={() => setConfirmClear(true)}
          >
            {tr(lang, 'clearData')}
          </button>
        )}
      </section>
    </div>
  )
}
