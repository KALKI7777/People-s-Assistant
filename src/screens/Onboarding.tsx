import { useState } from 'react'
import { LANGUAGES } from '../i18n/languages'
import { tr } from '../i18n/ui'
import { navigate } from '../lib/router'
import { useStore } from '../lib/store'
import { useSpeech } from '../lib/useVoice'
import type { Lang } from '../types'
import type { LangMeta } from '../i18n/languages'
import { CheckIcon, MicIcon, SpeakerIcon } from '../components/Icons'

export function Onboarding() {
  const { setLang, finishOnboarding } = useStore()
  const [selected, setSelected] = useState<Lang>('te')
  const { say, stop } = useSpeech()

  const preview = (meta: LangMeta) => {
    stop()
    say(meta.sample, meta.code, 0.9)
  }

  const choose = (meta: LangMeta) => {
    setSelected(meta.code)
    preview(meta)
  }

  const start = () => {
    stop()
    setLang(selected)
    finishOnboarding()
    navigate('/')
  }

  return (
    <div className="onboarding">
      <div className="onboarding-hero">
        <span className="app-mark" aria-hidden="true">
          <MicIcon size={34} />
        </span>
        <h1 className="onboarding-title" lang={selected}>
          {tr(selected, 'appName')}
        </h1>
        <p className="onboarding-tagline" lang={selected}>
          {tr(selected, 'tagline')}
        </p>
      </div>

      <div className="onboarding-body">
        <h2 className="section-title">{tr(selected, 'chooseLanguage')}</h2>
        <p className="section-hint">{tr(selected, 'voiceNote')}</p>

        <div className="lang-grid" role="group" aria-label={tr(selected, 'chooseLanguage')}>
          {LANGUAGES.map((meta) => {
            const active = selected === meta.code
            return (
              <div key={meta.code} className={`lang-card ${active ? 'is-selected' : ''}`}>
                <button
                  type="button"
                  className="lang-main"
                  onClick={() => choose(meta)}
                  aria-pressed={active}
                >
                  <span className="lang-native" lang={meta.code}>
                    {meta.native}
                    {active ? <CheckIcon size={15} /> : null}
                  </span>
                  <span className="lang-english">{meta.english}</span>
                </button>
                <button
                  type="button"
                  className="lang-listen"
                  onClick={() => preview(meta)}
                  aria-label={`${tr(selected, 'listenSample')} — ${meta.english}`}
                >
                  <SpeakerIcon size={18} />
                </button>
              </div>
            )
          })}
        </div>
      </div>

      <div className="onboarding-footer">
        <button type="button" className="btn btn--primary btn--block" onClick={start}>
          {tr(selected, 'continueBtn')}
        </button>
        <p className="fine-print">{tr(selected, 'translationsNote')}</p>
      </div>
    </div>
  )
}


