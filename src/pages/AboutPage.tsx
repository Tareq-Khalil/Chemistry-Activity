import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowUpRight,
  Briefcase,
  Code2,
  Cpu,
  Github,
  Globe2,
  Instagram,
  Layers,
  Linkedin,
  Mail,
  Shield,
  Twitter,
  X,
} from 'lucide-react'
import { team, type TeamMember } from '../data/team'
import { experiments } from '../data/experiments'
import { molecules } from '../data/molecules'

function cleanText(value?: string): string {
  return value?.trim() ?? ''
}

function getLanguages(value?: string | string[]): string[] {
  if (!value) return []
  const list = Array.isArray(value) ? value : value.split(',')
  return list.map((entry) => entry.trim()).filter(Boolean)
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length >= 2) return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
  return (parts[0]?.slice(0, 2) ?? 'HX').toUpperCase()
}

function normalizeUrl(url?: string): string {
  const trimmed = cleanText(url)
  if (!trimmed) return ''
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
}

function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return `${text.slice(0, maxLength).trimEnd()}…`
}

const techStack = [
  'React 18',
  'TypeScript',
  'Three.js / R3F',
  'MediaPipe Vision',
  'Web Workers',
  'Zustand',
  'Framer Motion',
  'i18next (EN / AR / JA)',
  'Vitest',
  'Supabase Ready',
]

export default function AboutPage() {
  const { t } = useTranslation()
  const [selected, setSelected] = useState<TeamMember | null>(null)

  useEffect(() => {
    if (!selected) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelected(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [selected])

  const selectedAbout = cleanText(selected?.introduction)
  const selectedRole = cleanText(selected?.role)
  const selectedUniversity = cleanText(selected?.university)
  const selectedId = cleanText(selected?.studentId)
  const selectedQuote = cleanText(selected?.quote)
  const selectedLanguages = getLanguages(selected?.favoriteLanguage)
  const selectedTech = cleanText(selected?.favoriteTechnology)
  const selectedSubject = cleanText(selected?.favoriteSubject)
  const selectedInterests = cleanText(selected?.interests)
  const selectedEmail = cleanText(selected?.email)
  const selectedGithub = normalizeUrl(selected?.github)
  const selectedLinkedin = normalizeUrl(selected?.linkedin)
  const selectedTwitter = normalizeUrl(selected?.twitter)
  const selectedInstagram = normalizeUrl(selected?.instagram)
  const selectedProjects = selected?.projects ?? []
  const selectedSubtitle = [selectedUniversity, selectedId ? `${t('about.idLabel')}: ${selectedId}` : '']
    .filter(Boolean)
    .join(' · ')
  const selectedSocials = Boolean(selectedTwitter || selectedGithub || selectedLinkedin || selectedInstagram)

  const modal = (
    <AnimatePresence>
      {selected && (
        <motion.div
          className="profile-modal-backdrop"
          role="presentation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelected(null)
          }}
        >
          <motion.section
            className="ref-profile-modal"
            role="dialog"
            aria-modal="true"
            aria-label={`${selected.name} ${t('about.profileLabel')}`}
            initial={{ opacity: 0, scale: 0.93, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
          >
            <span className="ref-modal-accent-bar" aria-hidden="true" />
            <button
              type="button"
              className="ref-modal-close"
              onClick={() => setSelected(null)}
              aria-label={t('common.close')}
            >
              <X size={18} />
            </button>

            <div className="ref-modal-left">
              <div className="ref-portrait-frame">
                {selected.photo ? (
                  <img src={selected.photo} alt={selected.name} />
                ) : (
                  <b className="ref-portrait-initials">{getInitials(selected.name)}</b>
                )}
              </div>

              {selectedRole && <span className="ref-role-pill">{selectedRole}</span>}
              <h2 className="ref-modal-name">{selected.name}</h2>
              {selectedSubtitle && <p className="ref-modal-subtitle">{selectedSubtitle}</p>}

              {selectedSocials && (
                <div className="ref-social-row">
                  {selectedTwitter && (
                    <a href={selectedTwitter} target="_blank" rel="noreferrer" aria-label="Twitter / X" title="Twitter / X">
                      <Twitter size={17} />
                    </a>
                  )}
                  {selectedGithub && (
                    <a href={selectedGithub} target="_blank" rel="noreferrer" aria-label="GitHub" title="GitHub">
                      <Github size={17} />
                    </a>
                  )}
                  {selectedLinkedin && (
                    <a href={selectedLinkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" title="LinkedIn">
                      <Linkedin size={17} />
                    </a>
                  )}
                  {selectedInstagram && (
                    <a href={selectedInstagram} target="_blank" rel="noreferrer" aria-label="Instagram" title="Instagram">
                      <Instagram size={17} />
                    </a>
                  )}
                </div>
              )}

              {selectedEmail && (
                <div className="ref-contact-pills">
                  <a href={`mailto:${selectedEmail}`} className="ref-contact-pill" title={selectedEmail}>
                    <Mail size={15} />
                    <span>{selectedEmail}</span>
                  </a>
                </div>
              )}
            </div>

            <div className="ref-modal-right">
              {selectedQuote && (
                <blockquote className="ref-quote-box">
                  <span className="ref-quote-mark" aria-hidden="true">“</span>
                  <p>{selectedQuote}</p>
                </blockquote>
              )}

              {selectedAbout ? (
                <div className="ref-section">
                  <h3>{t('about.aboutHeading')}</h3>
                  <p className="ref-about-text">{selectedAbout}</p>
                </div>
              ) : (
                <div className="ref-section">
                  <h3>{t('about.aboutHeading')}</h3>
                  <p className="ref-about-text">
                    Faculty of Engineering student at Egypt-Japan University of Science and Technology (E-JUST), collaborating on the Hanno X interactive chemistry companion.
                  </p>
                </div>
              )}

              {selectedProjects.length > 0 && (
                <div className="ref-section">
                  <h3><Briefcase size={13} /> RECENT WORK</h3>
                  <div className="ref-projects-grid">
                    {selectedProjects.map((project) =>
                      project.url ? (
                        <a
                          key={project.name}
                          href={project.url}
                          target="_blank"
                          rel="noreferrer"
                          className="ref-project-card"
                        >
                          <div>
                            <strong>{project.name}</strong>
                            <ArrowUpRight size={13} />
                          </div>
                          <p>{project.description}</p>
                        </a>
                      ) : (
                        <div key={project.name} className="ref-project-card">
                          <div>
                            <strong>{project.name}</strong>
                          </div>
                          <p>{project.description}</p>
                        </div>
                      ),
                    )}
                  </div>
                </div>
              )}

              {selectedLanguages.length > 0 && (
                <div className="ref-info-box">
                  <span className="ref-info-label">
                    <Code2 size={14} /> {t('about.favLanguages')}
                  </span>
                  <p className="ref-info-value">{selectedLanguages.join(', ')}</p>
                </div>
              )}

              {(selectedTech || selectedSubject || selectedInterests) && (
                <div className="ref-extra-grid">
                  {selectedTech && (
                    <div className="ref-info-box">
                      <span className="ref-info-label">{t('about.favTech')}</span>
                      <p className="ref-info-value">{selectedTech}</p>
                    </div>
                  )}
                  {selectedSubject && (
                    <div className="ref-info-box">
                      <span className="ref-info-label">{t('about.favSubject')}</span>
                      <p className="ref-info-value">{selectedSubject}</p>
                    </div>
                  )}
                  {selectedInterests && (
                    <div className="ref-info-box">
                      <span className="ref-info-label">{t('about.interests')}</span>
                      <p className="ref-info-value">{selectedInterests}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  )

  return (
    <div className="about-page">
      <header className="page-header">
        <p className="page-kicker">{t('about.kicker')}</p>
        <h1>{t('about.title')}</h1>
        <p>{t('about.subtitle')}</p>
      </header>

      {/* Platform Stats Bar */}
      <section className="about-stats-strip" aria-label="Hanno X highlights">
        <div>
          <Layers size={18} />
          <strong>{molecules.length}+</strong>
          <span>3D Structures + Custom</span>
        </div>
        <div>
          <Cpu size={18} />
          <strong>{experiments.length}</strong>
          <span>Interactive AR Labs</span>
        </div>
        <div>
          <Globe2 size={18} />
          <strong>3 Languages</strong>
          <span>English · العربية · 日本語</span>
        </div>
        <div>
          <Shield size={18} />
          <strong>100% Local</strong>
          <span>On-device camera privacy</span>
        </div>
      </section>

      <section className="about-grid">
        <motion.article initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.45 }}>
          <span>01</span>
          <h2>{t('about.visionTitle')}</h2>
          <p>{t('about.visionDesc')}</p>
        </motion.article>
        <motion.article initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.45, delay: 0.08 }}>
          <span>02</span>
          <h2>{t('about.missionTitle')}</h2>
          <p>{t('about.missionDesc')}</p>
        </motion.article>
        <motion.article initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.45, delay: 0.16 }}>
          <span>03</span>
          <h2>{t('about.techTitle')}</h2>
          <p>{t('about.techDesc')}</p>
        </motion.article>
      </section>

      {/* Architecture / Tech Stack */}
      <section className="about-stack-section">
        <div className="section-heading">
          <h2>Powered by modern web engineering</h2>
          <span>Architecture</span>
        </div>
        <div className="stack-pill-row">
          {techStack.map((item) => (
            <span key={item} className="stack-pill">{item}</span>
          ))}
        </div>
      </section>

      <section className="team-section">
        <div className="section-heading">
          <h2>{t('about.teamTitle')}</h2>
          <span>{t('about.profilesCount', { count: team.length })} · E-JUST</span>
        </div>

        <div className="team-grid">
          {team.map((member, index) => {
            const aboutPreview = cleanText(member.introduction)
            const languages = getLanguages(member.favoriteLanguage)
            const visibleLangs = languages.slice(0, 3)
            const extraLangCount = Math.max(0, languages.length - visibleLangs.length)
            const hasSocials = Boolean(member.github || member.linkedin || member.email)

            return (
              <motion.button
                type="button"
                className="team-card"
                key={member.id}
                onClick={() => setSelected(member)}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: index * 0.07, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="team-card-glow" aria-hidden="true" />
                <div className="team-avatar">
                  <span className="team-index">0{index + 1}</span>
                  <div className="avatar-placeholder">
                    {member.photo ? (
                      <img src={member.photo} alt={member.name} />
                    ) : (
                      <b>{getInitials(member.name)}</b>
                    )}
                  </div>
                </div>

                <div className="team-card-body">
                  <h3>{member.name}</h3>
                  {(member.university || member.studentId) && (
                    <p className="team-card-meta">
                      {member.university}
                      {member.studentId ? ` · ID ${member.studentId}` : ''}
                    </p>
                  )}
                  {aboutPreview && (
                    <p className="team-card-desc">{truncateText(aboutPreview, 96)}</p>
                  )}
                  {visibleLangs.length > 0 && (
                    <div className="team-lang-row">
                      {visibleLangs.map((lang) => (
                        <span key={lang} className="lang-pill">{lang}</span>
                      ))}
                      {extraLangCount > 0 && (
                        <span className="lang-pill more">+{extraLangCount}</span>
                      )}
                    </div>
                  )}
                  {member.projects && member.projects.length > 0 && (
                    <div className="team-lang-row">
                      {member.projects.slice(0, 2).map((p) => (
                        <span key={p.name} className="lang-pill project-pill">{p.name}</span>
                      ))}
                      {member.projects.length > 2 && (
                        <span className="lang-pill more">+{member.projects.length - 2} work</span>
                      )}
                    </div>
                  )}
                </div>

                <div className="team-card-footer">
                  <span className="team-card-cta">
                    {t('common.viewProfile')} <ArrowUpRight size={14} />
                  </span>
                  {hasSocials && (
                    <span className="team-card-dots" aria-hidden="true">
                      {member.github && <Github size={13} />}
                      {member.linkedin && <Linkedin size={13} />}
                      {member.email && <Mail size={13} />}
                    </span>
                  )}
                </div>
              </motion.button>
            )
          })}
        </div>
      </section>

      {typeof document !== 'undefined' ? createPortal(modal, document.body) : null}
    </div>
  )
}
