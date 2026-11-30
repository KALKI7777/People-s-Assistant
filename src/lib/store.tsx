import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { DOC_BY_ID } from '../i18n/documents'
import type { AppStatus, ChecklistState, DemoApplication, DocId, Lang, Profile } from '../types'

const KEYS = {
  profile: 'pa.profile.v1',
  checklist: 'pa.checklist.v1',
  apps: 'pa.apps.v1',
}

const DEFAULT_PROFILE: Profile = {
  lang: null,
  stateId: null,
  voiceOn: true,
  rate: 0.92,
  onboarded: false,
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return { ...fallback, ...(JSON.parse(raw) as object) } as T
  } catch {
    return fallback
  }
}

function readArray<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as T[]) : []
  } catch {
    return []
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage may be full or blocked — the app still works in memory */
  }
}

export function itemIds(docId: DocId): { docs: string[]; steps: string[] } {
  const doc = DOC_BY_ID[docId]
  return {
    docs: doc.content.en.docs.map((_, i) => `doc-${i}`),
    steps: doc.content.en.steps.map((_, i) => `step-${i}`),
  }
}

export function progressFor(docId: DocId, done: string[]): number {
  const { docs, steps } = itemIds(docId)
  const total = docs.length + steps.length
  if (!total) return 0
  const valid = done.filter((id) => docs.includes(id) || steps.includes(id)).length
  return Math.round((valid / total) * 100)
}

interface StoreValue {
  profile: Profile
  setLang: (lang: Lang) => void
  setStateId: (stateId: string | null) => void
  setVoiceOn: (on: boolean) => void
  setRate: (rate: number) => void
  finishOnboarding: () => void
  checklist: ChecklistState
  toggleItem: (docId: DocId, itemId: string) => void
  resetChecklist: (docId: DocId) => void
  apps: DemoApplication[]
  addApplication: (docId: DocId, stateId: string | null) => string
  setAppStatus: (id: string, status: AppStatus) => void
  removeApplication: (id: string) => void
  clearAll: () => void
}

const StoreContext = createContext<StoreValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile>(() => read(KEYS.profile, DEFAULT_PROFILE))
  const [checklist, setChecklist] = useState<ChecklistState>(() =>
    read<ChecklistState>(KEYS.checklist, {}),
  )
  const [apps, setApps] = useState<DemoApplication[]>(() => readArray<DemoApplication>(KEYS.apps))

  useEffect(() => write(KEYS.profile, profile), [profile])
  useEffect(() => write(KEYS.checklist, checklist), [checklist])
  useEffect(() => write(KEYS.apps, apps), [apps])

  const setLang = useCallback((lang: Lang) => {
    setProfile((p) => ({ ...p, lang }))
  }, [])

  const setStateId = useCallback((stateId: string | null) => {
    setProfile((p) => ({ ...p, stateId }))
  }, [])

  const setVoiceOn = useCallback((voiceOn: boolean) => {
    setProfile((p) => ({ ...p, voiceOn }))
  }, [])

  const setRate = useCallback((rate: number) => {
    setProfile((p) => ({ ...p, rate }))
  }, [])

  const finishOnboarding = useCallback(() => {
    setProfile((p) => ({ ...p, onboarded: true }))
  }, [])

  const toggleItem = useCallback((docId: DocId, itemId: string) => {
    setChecklist((prev) => {
      const current = prev[docId] ?? []
      const next = current.includes(itemId)
        ? current.filter((id) => id !== itemId)
        : [...current, itemId]
      return { ...prev, [docId]: next }
    })
  }, [])

  const resetChecklist = useCallback((docId: DocId) => {
    setChecklist((prev) => ({ ...prev, [docId]: [] }))
  }, [])

  const addApplication = useCallback((docId: DocId, stateId: string | null) => {
    const id = `app-${Date.now().toString(36)}`
    const now = Date.now()
    setApps((prev) => [
      {
        id,
        docId,
        stateId,
        createdAt: now,
        updatedAt: now,
        status: 'draft',
        done: [],
      },
      ...prev,
    ])
    return id
  }, [])

  const setAppStatus = useCallback((id: string, status: AppStatus) => {
    setApps((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status, updatedAt: Date.now() } : a)),
    )
  }, [])

  const removeApplication = useCallback((id: string) => {
    setApps((prev) => prev.filter((a) => a.id !== id))
  }, [])

  const clearAll = useCallback(() => {
    setApps([])
    setChecklist({})
    setProfile((p) => ({ ...p, onboarded: false, lang: null }))
  }, [])

  const value = useMemo<StoreValue>(
    () => ({
      profile,
      setLang,
      setStateId,
      setVoiceOn,
      setRate,
      finishOnboarding,
      checklist,
      toggleItem,
      resetChecklist,
      apps,
      addApplication,
      setAppStatus,
      removeApplication,
      clearAll,
    }),
    [
      profile,
      setLang,
      setStateId,
      setVoiceOn,
      setRate,
      finishOnboarding,
      checklist,
      toggleItem,
      resetChecklist,
      apps,
      addApplication,
      setAppStatus,
      removeApplication,
      clearAll,
    ],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}
