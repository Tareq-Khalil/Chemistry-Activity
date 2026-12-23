import { type ReactNode, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useTheme } from 'next-themes'
import { useTranslation } from 'react-i18next'
import { Atom, Menu, Moon, Sun, User, X } from 'lucide-react'
import { ScienceGuide } from './ScienceGuide'

export function Layout({ children }: { children: ReactNode }) {
  const { t, i18n } = useTranslation()
  const { theme, setTheme } = useTheme()
  const [open, setOpen] = useState(false)
  const location = useLocation()

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng)
    localStorage.setItem('atoms-language', lng)
  }

  const links = [
    ['/', t('nav.home')],
    ['/laboratory', t('nav.laboratory')],
    ['/molecules', 'Molecules'],
    ['/about', t('nav.about')],
    ['/learn', 'Learn'],
    ['/contact', 'Contact'],
  ]

  return (
    <div className="app-shell">
      <header className="site-header">
        <Link className="brand" to="/" aria-label="ATOMA home" onClick={() => setOpen(false)}>
          <span className="brand-mark"><Atom size={22} /></span>
          <span><strong>ATOMA</strong><small>SCIENCE, AT YOUR FINGERTIPS</small></span>
        </Link>
        <nav className={open ? 'main-nav is-open' : 'main-nav'} aria-label="Primary navigation">
          <button className="nav-close" type="button" onClick={() => setOpen(false)} aria-label="Close menu"><X /></button>
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} onClick={() => setOpen(false)}>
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
          <button className="icon-button" type="button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label="Toggle theme">
            {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          <Link className="icon-button" to="/profile" aria-label="Profile"><User size={18} /></Link>
          <button className="menu-button" type="button" onClick={() => setOpen(true)} aria-label="Open menu"><Menu /></button>
        </div>
      </header>
      <main key={location.pathname} className="page-main">{children}</main>
      <footer className="site-footer">
        <div className="footer-brand"><Atom size={18} /><span>ATOMA</span></div>
        <p>Local camera processing. No frames are uploaded or recorded.</p>
        <nav aria-label="Footer navigation">
          <Link to="/about">About</Link>
          <Link to="/laboratory">Laboratory</Link>
          <Link to="/molecules">Molecules</Link>
        </nav>
      </footer>
      <ScienceGuide/>
    </div>
  )
}
