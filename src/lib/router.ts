import { useEffect, useState } from 'react'
import { isDocId } from '../i18n/documents'
import type { DocId } from '../types'

export type Route =
  | { name: 'home' }
  | { name: 'chat'; docId: DocId | null }
  | { name: 'guide'; docId: DocId }
  | { name: 'apps' }
  | { name: 'settings' }

export function parseHash(hash: string): Route {
  const clean = hash.replace(/^#/, '').replace(/^\/+/, '')
  const [path, query] = clean.split('?')
  const parts = path.split('/').filter(Boolean)

  if (parts[0] === 'chat') {
    const q = new URLSearchParams(query ?? '')
    const fromQuery = q.get('doc')
    const fromPath = parts[1]
    const docId =
      fromPath && isDocId(fromPath) ? fromPath : fromQuery && isDocId(fromQuery) ? fromQuery : null
    return { name: 'chat', docId }
  }
  if (parts[0] === 'guide' && parts[1] && isDocId(parts[1])) {
    return { name: 'guide', docId: parts[1] }
  }
  if (parts[0] === 'apps') return { name: 'apps' }
  if (parts[0] === 'settings') return { name: 'settings' }
  return { name: 'home' }
}

export function navigate(path: string): void {
  const target = path.startsWith('#') ? path : `#${path}`
  if (window.location.hash === target) {
    window.dispatchEvent(new HashChangeEvent('hashchange'))
    return
  }
  window.location.hash = target
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash))
  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash))
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}

export function goHome(): void {
  navigate('/')
}
