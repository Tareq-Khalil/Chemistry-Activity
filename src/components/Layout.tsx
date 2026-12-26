import { type ReactNode, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useTheme } from 'next-themes'
import { useTranslation } from 'react-i18next'
import { Globe, Heart, Menu, Moon, Sun, User, X } from 'lucide-react'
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

  // Close drawer on route change
  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  // Lock body scroll & close on Escape when mobile drawer is open
  useEffect(() => {
    if (!open) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const links = [
    ['/', t('nav.home')],
    ['/about', t('nav.about')],
    ['/laboratory', t('nav.laboratory')],
    ['/molecules', t('nav.molecules')],
    ['/learn', t('nav.learn')],
    ['/contact', t('nav.contact')],
  ]

  const isDark = theme !== 'light'
  const currentLang = i18n.resolvedLanguage || 'en'

  const mobileDrawer = (
    <div className={open ? 'mobile-drawer-root is-open' : 'mobile-drawer-root'} aria-hidden={!open}>
      <div className="mobile-drawer-backdrop" onClick={() => setOpen(false)} />
      <aside className="mobile-drawer-panel" role="dialog" aria-modal="true" aria-label="Navigation menu">
        <div className="mobile-drawer-head">
          <Link className="brand" to="/" onClick={() => setOpen(false)}>
            <span className="brand-mark">
              <img src="/hannox.png" alt="Hanno X logo" />
            </span>
            <span>
              <strong>Hanno X</strong>
              <small>{t('brand.tagline')}</small>
            </span>
          </Link>
          <button
            className="mobile-drawer-close"
            type="button"
            onClick={() => setOpen(false)}
            aria-label={t('common.close')}
          >
            <X size={20} />
          </button>
        </div>

        <nav className="mobile-drawer-nav" aria-label="Mobile navigation">
          {links.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => (isActive ? 'mobile-nav-link active' : 'mobile-nav-link')}
              onClick={() => setOpen(false)}
            >
              {label}
            </NavLink>
          ))}
          <NavLink
            to="/profile"
            className={({ isActive }) => (isActive ? 'mobile-nav-link active' : 'mobile-nav-link')}
            onClick={() => setOpen(false)}
          >
            {currentUser ? `${currentUser.name} (${t('nav.profile')})` : t('nav.profile')}
          </NavLink>
        </nav>

        <div className="mobile-drawer-controls">
          <div className="mobile-control-row">
            <span><Globe size={15} /> Language</span>
            <select
              value={currentLang}
              aria-label="Language"
              onChange={(event) => changeLanguage(event.target.value)}
            >
              <option value="en">English (EN)</option>
              <option value="ar">العربية (AR)</option>
              <option value="ja">日本語 (JA)</option>
            </select>
          </div>
          <button
            type="button"
            className="mobile-theme-btn"
            onClick={() => setTheme(isDark ? 'light' : 'dark')}
          >
            {isDark ? <Moon size={16} /> : <Sun size={16} />}
            <span>{isDark ? 'Dark mode' : 'Light mode'}</span>
          </button>
        </div>
      </aside>
    </div>
  )

  return (
    <div className="app-shell">
      <MolecularCursorField />
      <header className="site-header">
        <Link className="brand" to="/" aria-label="Hanno X home" onClick={() => setOpen(false)}>
          <span className="brand-mark">
            <img src="/hannox.png" alt="Hanno X logo" />
          </span>
          <span>
            <strong>Hanno X</strong>
            <small>{t('brand.tagline')}</small>
          </span>
        </Link>

        <nav className="main-nav desktop-nav" aria-label="Primary navigation">
          {links.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="header-actions">
          <label className="language-select desktop-only-control" aria-label="Language">
            <select value={currentLang} onChange={(event) => changeLanguage(event.target.value)}>
              <option value="en">EN</option>
              <option value="ar">AR</option>
              <option value="ja">JA</option>
            </select>
          </label>
          <button
            className="icon-button desktop-only-control"
            type="button"
            onClick={() => setTheme(isDark ? 'light' : 'dark')}
            aria-label="Toggle theme"
          >
            {isDark ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          <Link
            className="icon-button header-profile-btn"
            to="/profile"
            aria-label={t('nav.profile')}
            title={currentUser ? currentUser.name : t('nav.profile')}
          >
            {currentUser ? (
              <span className="header-user-initials">{userInitials(currentUser.name)}</span>
            ) : (
              <User size={18} />
            )}
          </Link>
          <button
            className="menu-button"
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            aria-expanded={open}
          >
            <Menu size={20} />
          </button>
        </div>
      </header>

      <main key={location.pathname} className="page-main page-enter">{children}</main>

      <footer className="site-footer">
        <div className="footer-brand">
          <img src="/hannox.png" alt="Hanno X logo" />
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
      {typeof document !== 'undefined' ? createPortal(mobileDrawer, document.body) : null}
    </div>
  )
}
