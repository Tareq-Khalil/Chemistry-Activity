import { type ReactNode, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useTheme } from 'next-themes'
import { useTranslation } from 'react-i18next'
import { Heart, Menu, Moon, Sun, User, X } from 'lucide-react'
import { ScienceGuide } from './ScienceGuide'
import { MolecularCursorField } from './MolecularCursorField'
import { useAccountStore } from '../store/useAccountStore'

function userInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length >= 2) return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
  return (parts[0]?.slice(0, 2) ?? 'HX').toUpperCase()
}

export function Layout({ children }: { children: ReactNode }) {
  const { t, i18n } = useTranslation()
  const { theme, setTheme } = useTheme()
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const currentUser = useAccountStore((state) => state.currentUser)

  const changeLanguage = (lng: string) => {
    void i18n.changeLanguage(lng)
    localStorage.setItem('atoms-language', lng)
  }

  // About is right after Home as requested
  const links = [
    ['/', t('nav.home')],
    ['/about', t('nav.about')],
    ['/laboratory', t('nav.laboratory')],
    ['/molecules', t('nav.molecules')],
    ['/learn', t('nav.learn')],
    ['/contact', t('nav.contact')],
  ]

  return (
    <div className="app-shell">
      <MolecularCursorField />
      <header className="site-header">
        <Link className="brand" to="/" aria-label="Hanno X home" onClick={() => setOpen(false)}>
          <span className="brand-mark">
            <img src="/atoma-icon-192.png" alt="" aria-hidden="true" />
          </span>
          <span>
            <strong>Hanno X</strong>
            <small>{t('brand.tagline')}</small>
          </span>
        </Link>
        <nav className={open ? 'main-nav is-open' : 'main-nav'} aria-label="Primary navigation">
          <button className="nav-close" type="button" onClick={() => setOpen(false)} aria-label={t('common.close')}>
            <X />
          </button>
          {links.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              onClick={() => setOpen(false)}
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="header-actions">
          <label className="language-select" aria-label="Language">
            <select value={i18n.resolvedLanguage || 'en'} onChange={(event) => changeLanguage(event.target.value)}>
              <option value="en">EN</option>
              <option value="ar">AR</option>
              <option value="ja">JA</option>
            </select>
          </label>
          <button
            className="icon-button"
            type="button"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          <Link className="icon-button header-profile-btn" to="/profile" aria-label={t('nav.profile')} title={currentUser ? currentUser.name : t('nav.profile')}>
            {currentUser ? (
              <span className="header-user-initials">{userInitials(currentUser.name)}</span>
            ) : (
              <User size={18} />
            )}
          </Link>
          <button className="menu-button" type="button" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu />
          </button>
        </div>
      </header>
      <main key={location.pathname} className="page-main page-enter">{children}</main>
      <footer className="site-footer">
        <div className="footer-brand">
          <img src="/atoma-icon-192.png" alt="" aria-hidden="true" />
          <span>Hanno X</span>
        </div>
        <p className="footer-signature">
          <span className="footer-signature-lead">
            {t('brand.madeWithLove')}
            <Heart size={14} fill="currentColor" aria-hidden="true" />
          </span>
          <strong>{t('brand.ejustStudents')}</strong>
        </p>
        <nav aria-label="Footer navigation">
          <Link to="/about">{t('nav.about')}</Link>
          <Link to="/laboratory">{t('nav.laboratory')}</Link>
          <Link to="/molecules">{t('nav.molecules')}</Link>
        </nav>
      </footer>
      <ScienceGuide />
    </div>
  )
}
