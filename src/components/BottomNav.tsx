import { tr } from '../i18n/ui'
import type { Lang } from '../types'
import type { Route } from '../lib/router'
import { ChatIcon, HomeIcon, ListIcon } from './Icons'

interface BottomNavProps {
  route: Route
  lang: Lang
}

const tabs = [
  { name: 'home' as const, href: '#/', icon: HomeIcon, key: 'navHome' as const },
  { name: 'chat' as const, href: '#/chat', icon: ChatIcon, key: 'navAssistant' as const },
  { name: 'apps' as const, href: '#/apps', icon: ListIcon, key: 'navApps' as const },
]

export function BottomNav({ route, lang }: BottomNavProps) {
  return (
    <nav className="bottom-nav" aria-label={tr(lang, 'navHome')}>
      {tabs.map((tab) => {
        const active = route.name === tab.name
        const Icon = tab.icon
        return (
          <a
            key={tab.name}
            href={tab.href}
            className={`nav-item ${active ? 'is-active' : ''}`}
            aria-current={active ? 'page' : undefined}
          >
            <Icon size={24} />
            <span>{tr(lang, tab.key)}</span>
          </a>
        )
      })}
    </nav>
  )
}
