import { useMemo, useState } from 'react'
import { Checklist, Progress } from '../components/Checklist'
import { ConfirmSheet, Sheet } from '../components/Sheet'
import { Header } from '../components/Header'
import { CheckIcon, ExternalIcon, SpeakerIcon, StopIcon } from '../components/Icons'
import { DOC_BY_ID } from '../i18n/documents'
import { STATES, stateName, statePortal } from '../i18n/states'
import { chat } from '../i18n/chat'
import { tr } from '../i18n/ui'
import { guideSpeech } from '../lib/dialog'
import { navigate } from '../lib/router'
import { itemIds, progressFor, useStore } from '../lib/store'
import { effectiveStatus, statusLabel, statusTone } from '../lib/status'
import { useSpeech } from '../lib/useVoice'
import type { DocId, Lang } from '../types'

export function Guide({ docId }: { docId: DocId }) {
  const store = useStore()
  const lang: Lang = store.profile.lang ?? 'en'
  const doc = DOC_BY_ID[docId]
  const c = doc.content[lang]
  const done = store.checklist[docId] ?? []
  const progress = progressFor(docId, done)
  const { docs: docItemIds, steps: stepItemIds } = itemIds(docId)
  const total = docItemIds.length + stepItemIds.length

  const [answers, setAnswers] = useState<Record<number, boolean>>({})
  const [stateOpen, setStateOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)

  const { say, stop, speaking } = useSpeech()
  const app = store.apps.find((a) => a.docId === docId) ?? null
  const appStatus = app ? effectiveStatus(app, progress) : null

  const portal = useMemo(
    () => (doc.stateLevel ? statePortal(store.profile.stateId) : undefined) ?? doc.portals[0],
    [doc, store.profile.stateId],
  )

  const listen = () => {
    if (speaking) {
      stop()
      return
    }
    say(guideSpeech(lang, docId), lang, store.profile.rate)
  }

  const answer = (index: number, value: boolean) => {
    setAnswers((prev) => ({ ...prev, [index]: value }))
  }

  const startApp = () => {
    if (app) {
      navigate('/apps')
      return
    }
    store.addApplication(docId, store.profile.stateId)
  }

  return (
    <div className="screen-body guide">
      <Header title={c.name} backTo="#/" />

      <section className="guide-hero">
        <span className={`guide-icon tone-${doc.tone}`} aria-hidden="true">
          {doc.icon}
        </span>
        <h1 className="guide-title" lang={lang}>
          {c.name}
        </h1>
        <p className="guide-what" lang={lang}>
          {c.what}
        </p>
        <div className="guide-actions">
          <button type="button" className="btn btn--ghost btn--small" onClick={listen}>
            {speaking ? <StopIcon size={16} /> : <SpeakerIcon size={18} />}
            {speaking ? tr(lang, 'stopVoice') : tr(lang, 'listenAll')}
          </button>
          <a className="btn btn--primary btn--small" href={`#/chat/${docId}`}>
            {tr(lang, 'askAssistant')}
          </a>
        </div>
        {doc.stateLevel ? (
          <button type="button" className="state-chip" onClick={() => setStateOpen(true)}>
            <span className="state-chip-label">{tr(lang, 'stateLabel')}:</span>
            <span>{store.profile.stateId ? stateName(store.profile.stateId, lang) : '—'}</span>
            <span className="state-chip-cta">{tr(lang, 'changeState')}</span>
          </button>
        ) : null}
      </section>

      <section className="card">
        <Progress value={progress} label={tr(lang, 'yourProgress')} />
        <p className="card-note">
          {done.filter((id) => docItemIds.includes(id) || stepItemIds.includes(id)).length} / {total}
        </p>
        {done.length > 0 ? (
          <button
            type="button"
            className="link-btn"
            onClick={() => store.resetChecklist(docId)}
          >
            {tr(lang, 'resetProgress')}
          </button>
        ) : null}
      </section>

      <section className="card">
        <h2 className="card-title">{tr(lang, 'docPurpose')}</h2>
        <ul className="bullet-list" lang={lang}>
          {c.purpose.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h2 className="card-title">{tr(lang, 'quickCheck')}</h2>
        <div className="question-list" lang={lang}>
          {c.questions.map((q, i) => (
            <div className="question" key={q}>
              <p className="question-text">{q}</p>
              <div className="yesno" role="group" aria-label={q}>
                <button
                  type="button"
                  className={`yesno-btn ${answers[i] === true ? 'is-yes' : ''}`}
                  onClick={() => answer(i, true)}
                  aria-pressed={answers[i] === true}
                >
                  {tr(lang, 'yes')}
                </button>
                <button
                  type="button"
                  className={`yesno-btn ${answers[i] === false ? 'is-no' : ''}`}
                  onClick={() => answer(i, false)}
                  aria-pressed={answers[i] === false}
                >
                  {tr(lang, 'no')}
                </button>
              </div>
              {answers[i] === false ? (
                <p className="question-note">{tr(lang, 'needFirst')}</p>
              ) : null}
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <h2 className="card-title">
          {tr(lang, 'docsNeeded')}
          <span className="count-badge">
            {done.filter((id) => docItemIds.includes(id)).length}/{docItemIds.length}
          </span>
        </h2>
        <Checklist
          label={tr(lang, 'docsNeeded')}
          items={c.docs.map((label, i) => ({ id: `doc-${i}`, label }))}
          done={done}
          onToggle={(id) => store.toggleItem(docId, id)}
        />
      </section>

      <section className="card">
        <h2 className="card-title">
          {tr(lang, 'howToApply')}
          <span className="count-badge">
            {done.filter((id) => stepItemIds.includes(id)).length}/{stepItemIds.length}
          </span>
        </h2>
        <Checklist
          label={tr(lang, 'howToApply')}
          numbered
          items={c.steps.map((label, i) => ({ id: `step-${i}`, label }))}
          done={done}
          onToggle={(id) => store.toggleItem(docId, id)}
        />
      </section>

      <section className="card">
        <h2 className="card-title">{tr(lang, 'feeAndTime')}</h2>
        <dl className="fact-list">
          <div className="fact">
            <dt>{tr(lang, 'fee')}</dt>
            <dd>{c.fee ?? tr(lang, 'notVerified')}</dd>
          </div>
          <div className="fact">
            <dt>{tr(lang, 'time')}</dt>
            <dd>{c.time ?? tr(lang, 'notVerified')}</dd>
          </div>
        </dl>
        <p className="fine-print">
          {tr(lang, 'demoData')} · {tr(lang, 'disclaimerTitle')}
        </p>
        {portal ? (
          <a className="portal-link" href={portal.url} target="_blank" rel="noopener noreferrer">
            <ExternalIcon size={14} />
            {portal.label}
          </a>
        ) : null}
      </section>

      <section className="card">
        <h2 className="card-title">{tr(lang, 'whereToApply')}</h2>
        <p className="card-text" lang={lang}>
          {c.office}
        </p>
        <div className="portal-list">
          {doc.stateLevel && statePortal(store.profile.stateId) ? (
            <a
              className="portal-link"
              href={statePortal(store.profile.stateId)!.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalIcon size={14} />
              {statePortal(store.profile.stateId)!.label}
            </a>
          ) : null}
          {doc.portals.map((p) => (
            <a
              className="portal-link"
              key={p.url}
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalIcon size={14} />
              {p.label}
            </a>
          ))}
        </div>
      </section>

      <section className="card">
        <h2 className="card-title">{tr(lang, 'howToTrack')}</h2>
        <ul className="bullet-list" lang={lang}>
          {c.tracking.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </section>

      <section className="card card--demo">
        <h2 className="card-title">{tr(lang, 'startDemoApp')}</h2>
        {app ? (
          <>
            <div className="app-status-row">
              <span className={`status status--${statusTone(appStatus!)}`}>
                {statusLabel(lang, appStatus!)}
              </span>
              <span className="app-status-progress">{progress}%</span>
            </div>
            <p className="card-note">{tr(lang, 'demoBanner')}</p>
            <div className="btn-row">
              <button type="button" className="btn btn--ghost btn--small" onClick={() => navigate('/apps')}>
                {tr(lang, 'navApps')}
              </button>
              {progress >= 100 && app.status !== 'demo_submitted' ? (
                <button
                  type="button"
                  className="btn btn--primary btn--small"
                  onClick={() => setConfirmOpen(true)}
                >
                  {tr(lang, 'demoSubmitBtn')}
                </button>
              ) : null}
            </div>
          </>
        ) : (
          <>
            <p className="card-note">{tr(lang, 'demoBanner')}</p>
            {doc.stateLevel && !store.profile.stateId ? (
              <p className="card-note card-note--warn">{chat(lang, 'stateUnknown')}</p>
            ) : null}
            <button type="button" className="btn btn--primary btn--block" onClick={startApp}>
              {tr(lang, 'startDemoApp')}
            </button>
          </>
        )}
      </section>

      <Sheet open={stateOpen} title={tr(lang, 'stateLabel')} onClose={() => setStateOpen(false)}>
        <ul className="state-list">
          {STATES.map((s) => {
            const active = store.profile.stateId === s.id
            return (
              <li key={s.id}>
                <button
                  type="button"
                  className={`state-row ${active ? 'is-active' : ''}`}
                  onClick={() => {
                    store.setStateId(s.id)
                    setStateOpen(false)
                  }}
                  aria-pressed={active}
                >
                  <span>{s.name[lang] ?? s.name.en}</span>
                  {active ? <CheckIcon size={16} /> : null}
                </button>
              </li>
            )
          })}
        </ul>
      </Sheet>

      <ConfirmSheet
        open={confirmOpen}
        title={tr(lang, 'demoSubmitBtn')}
        body={tr(lang, 'demoSubmitExplain')}
        confirmLabel={tr(lang, 'demoSubmitBtn')}
        cancelLabel={tr(lang, 'cancel')}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          if (app) store.setAppStatus(app.id, 'demo_submitted')
          setConfirmOpen(false)
        }}
      />

    </div>
  )
}


