import { useState } from 'react'
import { Header } from '../components/Header'
import { CheckIcon, InfoIcon, TrashIcon } from '../components/Icons'
import { Progress } from '../components/Checklist'
import { ConfirmSheet } from '../components/Sheet'
import { DOCS, DOC_BY_ID } from '../i18n/documents'
import { stateName } from '../i18n/states'
import { tr } from '../i18n/ui'
import { navigate } from '../lib/router'
import { progressFor, useStore } from '../lib/store'
import { effectiveStatus, shortDate, statusLabel, statusTone } from '../lib/status'
import type { AppStatus, Lang } from '../types'

const STAGES: { status: AppStatus; key: 'statusDraft' | 'statusPreparing' | 'statusDemoReady' | 'statusDemoSubmitted' }[] = [
  { status: 'draft', key: 'statusDraft' },
  { status: 'preparing', key: 'statusPreparing' },
  { status: 'demo_ready', key: 'statusDemoReady' },
  { status: 'demo_submitted', key: 'statusDemoSubmitted' },
]

export function Applications() {
  const { profile, apps, checklist, removeApplication, setAppStatus } = useStore()
  const lang: Lang = profile.lang ?? 'en'
  const [openId, setOpenId] = useState<string | null>(null)
  const [removeId, setRemoveId] = useState<string | null>(null)
  const [submitId, setSubmitId] = useState<string | null>(null)

  const removeTarget = apps.find((a) => a.id === removeId) ?? null
  const submitTarget = apps.find((a) => a.id === submitId) ?? null

  return (
    <div className="screen-body">
      <Header title={tr(lang, 'trackerTitle')} backTo="#/" />

      <p className="demo-strip">{tr(lang, 'demoBanner')}</p>

      {apps.length === 0 ? (
        <section className="empty-state">
          <span className="empty-icon" aria-hidden="true">
            🗂️
          </span>
          <p className="empty-title">{tr(lang, 'trackerEmpty')}</p>
          <div className="empty-docs">
            {DOCS.map((d) => (
              <a className="chip chip--doc" key={d.id} href={`#/guide/${d.id}`}>
                <span aria-hidden="true">{d.icon}</span>
                {d.content[lang].name}
              </a>
            ))}
          </div>
        </section>
      ) : (
        <div className="app-list">
          {apps.map((app) => {
            const doc = DOC_BY_ID[app.docId]
            const done = checklist[app.docId] ?? []
            const progress = progressFor(app.docId, done)
            const status = effectiveStatus(app, progress)
            const reached = STAGES.findIndex((s) => s.status === status)
            const open = openId === app.id
            return (
              <article className="app-card" key={app.id}>
                <div className="app-card-head">
                  <span className={`doc-icon doc-icon--small tone-${doc.tone}`} aria-hidden="true">
                    {doc.icon}
                  </span>
                  <div className="app-card-titles">
                    <h2 className="app-card-title">{doc.content[lang].name}</h2>
                    <p className="app-card-meta">
                      {app.stateId ? `${stateName(app.stateId, lang)} · ` : ''}
                      {shortDate(app.updatedAt, lang)}
                    </p>
                  </div>
                  <span className={`status status--${statusTone(status)}`}>
                    {statusLabel(lang, status)}
                  </span>
                </div>

                <Progress value={progress} label={tr(lang, 'yourProgress')} />

                <div className="app-card-actions">
                  <a className="btn btn--ghost btn--small" href={`#/guide/${app.docId}`}>
                    {tr(lang, 'openGuide')}
                  </a>
                  <button
                    type="button"
                    className="btn btn--ghost btn--small"
                    onClick={() => setOpenId(open ? null : app.id)}
                    aria-expanded={open}
                  >
                    {tr(lang, 'timeline')}
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn--small"
                    onClick={() => setRemoveId(app.id)}
                    aria-label={tr(lang, 'delete')}
                  >
                    <TrashIcon size={17} />
                  </button>
                </div>

                {open ? (
                  <div className="app-detail">
                    <ol className="timeline">
                      {STAGES.map((stage, index) => (
                        <li key={stage.status} className={index <= reached ? 'is-reached' : ''}>
                          <span className="timeline-dot" aria-hidden="true">
                            {index <= reached ? <CheckIcon size={12} /> : null}
                          </span>
                          <span className="timeline-label">{tr(lang, stage.key)}</span>
                        </li>
                      ))}
                    </ol>

                    <p className="app-note">
                      <InfoIcon size={16} />
                      {tr(lang, 'demoSubmitExplain')}
                    </p>

                    {progress >= 100 && app.status !== 'demo_submitted' ? (
                      <button
                        type="button"
                        className="btn btn--primary btn--small"
                        onClick={() => setSubmitId(app.id)}
                      >
                        {tr(lang, 'demoSubmitBtn')}
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </article>
            )
          })}
        </div>
      )}

      <section className="help-card">
        <p className="card-note card-note--muted">{tr(lang, 'disclaimerBody')}</p>
      </section>

      <ConfirmSheet
        open={Boolean(submitId)}
        title={tr(lang, 'demoSubmitBtn')}
        body={tr(lang, 'demoSubmitExplain')}
        confirmLabel={tr(lang, 'demoSubmitBtn')}
        cancelLabel={tr(lang, 'cancel')}
        onClose={() => setSubmitId(null)}
        onConfirm={() => {
          if (submitTarget) setAppStatus(submitTarget.id, 'demo_submitted')
          setSubmitId(null)
        }}
      />

      <ConfirmSheet
        open={Boolean(removeId)}
        title={tr(lang, 'delete')}
        body={removeTarget ? DOC_BY_ID[removeTarget.docId].content[lang].name : ''}
        confirmLabel={tr(lang, 'delete')}
        cancelLabel={tr(lang, 'cancel')}
        onClose={() => setRemoveId(null)}
        onConfirm={() => {
          if (removeTarget) removeApplication(removeTarget.id)
          setRemoveId(null)
        }}
      />

      <button type="button" className="link-btn centered" onClick={() => navigate('/')}>
        {tr(lang, 'back')}
      </button>
    </div>
  )
}
