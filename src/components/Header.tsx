import type { ReactNode } from 'react'
import { navigate } from '../lib/router'
import { BackIcon } from './Icons'

interface HeaderProps {
  title: string
  subtitle?: string
  backTo?: string
  right?: ReactNode
}

export function Header({ title, subtitle, backTo, right }: HeaderProps) {
  return (
    <header className="app-header">
      {backTo ? (
        <button
          type="button"
          className="icon-btn"
          onClick={() => navigate(backTo)}
          aria-label="Back"
        >
          <BackIcon size={24} />
        </button>
      ) : (
        <span className="header-spacer" />
      )}
      <div className="header-titles">
        <h1 className="header-title">{title}</h1>
        {subtitle ? <p className="header-subtitle">{subtitle}</p> : null}
      </div>
      <div className="header-right">{right}</div>
    </header>
  )
}
