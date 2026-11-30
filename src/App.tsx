import { useEffect, useRef } from 'react'
import { BottomNav } from './components/BottomNav'
import { useChat } from './lib/chatStore'
import { useRoute } from './lib/router'
import { useStore } from './lib/store'
import { Applications } from './screens/Applications'
import { Chat } from './screens/Chat'
import { Guide } from './screens/Guide'
import { Home } from './screens/Home'
import { Onboarding } from './screens/Onboarding'
import { Settings } from './screens/Settings'
import type { Lang } from './types'

export function App() {
  const { profile } = useStore()
  const route = useRoute()
  const chat = useChat()
  const mainRef = useRef<HTMLElement>(null)
  const docId = route.name === 'chat' || route.name === 'guide' ? route.docId : null
  const routeKey = `${route.name}:${docId ?? ''}`
  const { stopVoice } = chat

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 })
  }, [routeKey])

  // Stop any spoken reply when the screen (or guide document) changes.
  useEffect(() => {
    stopVoice()
  }, [routeKey, stopVoice])

  if (!profile.onboarded || !profile.lang) {
    return (
      <div className="shell">
        <main className="screen">
          <Onboarding />
        </main>
      </div>
    )
  }

  const lang: Lang = profile.lang
  const showNav = route.name === 'home' || route.name === 'chat' || route.name === 'apps'

  return (
    <div className="shell">
      <main ref={mainRef} className={`screen ${route.name === 'chat' ? 'screen--chat' : ''}`}>
        {route.name === 'home' ? <Home /> : null}
        {route.name === 'chat' ? <Chat docId={route.docId} /> : null}
        {route.name === 'guide' ? <Guide docId={route.docId} /> : null}
        {route.name === 'apps' ? <Applications /> : null}
        {route.name === 'settings' ? <Settings /> : null}
      </main>
      {showNav ? <BottomNav route={route} lang={lang} /> : null}
    </div>
  )
}
