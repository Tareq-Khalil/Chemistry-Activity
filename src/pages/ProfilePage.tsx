import { FormEvent, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import {
  ArrowUpRight,
  Bookmark,
  Download,
  Edit3,
  FlaskConical,
  LogIn,
  LogOut,
  NotebookPen,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  UserCheck,
  UserPlus,
} from 'lucide-react'
import { toast } from 'sonner'
import { experiments, type ExperimentDefinition } from '../data/experiments'
import { molecules } from '../data/molecules'
import { chemistryDetails } from '../data/chemistryDetails'
import { ChemistryDetailsModal } from '../components/ChemistryDetailsModal'
import { useAppStore } from '../store/useAppStore'
import { useAccountStore } from '../store/useAccountStore'
import { activeAuthAdapter, isSupabaseConfigured, type StudyRole } from '../lib/auth'

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length >= 2) return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
  return (parts[0]?.slice(0, 2) ?? 'HX').toUpperCase()
}

export default function ProfilePage() {
  const { t } = useTranslation()
  const progress = useAppStore((state) => state.progress)
  const reset = useAppStore((state) => state.resetProgress)

  const currentUser = useAccountStore((state) => state.currentUser)
  const buckets = useAccountStore((state) => state.buckets)
  const setCurrentUser = useAccountStore((state) => state.setCurrentUser)
  const signOut = useAccountStore((state) => state.signOut)
  const deleteCustomMolecule = useAccountStore((state) => state.deleteCustomMolecule)
  const exportActiveData = useAccountStore((state) => state.exportActiveData)
  const importActiveData = useAccountStore((state) => state.importActiveData)

  const [inspecting, setInspecting] = useState<ExperimentDefinition | null>(null)
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signup')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<StudyRole>('student')
  const [institution, setInstitution] = useState('')
  const [authBusy, setAuthBusy] = useState(false)
  const [editingProfile, setEditingProfile] = useState(false)
  const [editName, setEditName] = useState('')
  const [editInstitution, setEditInstitution] = useState('')
  const [editBio, setEditBio] = useState('')
  const [editFavElement, setEditFavElement] = useState('C')
  const [activeTab, setActiveTab] = useState<'overview' | 'saved' | 'notes'>('overview')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const activeBucket = buckets[currentUser?.id ?? 'guest'] ?? {
    customMolecules: [],
    bookmarks: [],
    notes: {},
  }

  const total = experiments.length
  const completed = Object.values(progress).filter((item) => item.completed).length
  const percent = total ? Math.round((completed / total) * 100) : 0
  const unlockedExperiments = experiments.filter((exp) => progress[exp.id]?.completed)
  const allMolecules = [...activeBucket.customMolecules, ...molecules]
  const bookmarkedMolecules = allMolecules.filter((m) => activeBucket.bookmarks.includes(m.id))
  const noteEntries = Object.entries(activeBucket.notes).filter(([, text]) => text.trim().length > 0)

  const subtitle =
    completed === 0
      ? t('profile.subStart')
      : completed >= total
        ? t('profile.subDone')
        : t('profile.subProgress', { count: total - completed })

  async function handleAuthSubmit(event: FormEvent) {
    event.preventDefault()
    setAuthBusy(true)
    try {
      if (authMode === 'signup') {
        const res = await activeAuthAdapter.signUp({ name, email, password, role, institution })
        if (!res.ok || !res.data) {
          toast.error(res.error || 'Could not create account.')
          return
        }
        setCurrentUser(res.data, true)
        toast.success(`Welcome to Hanno X, ${res.data.name}! Your guest items were migrated.`)
      } else {
        const res = await activeAuthAdapter.signIn({ email, password })
        if (!res.ok || !res.data) {
          toast.error(res.error || 'Sign-in failed.')
          return
        }
        setCurrentUser(res.data, false)
        toast.success(`Welcome back, ${res.data.name}!`)
      }
      setPassword('')
    } finally {
      setAuthBusy(false)
    }
  }

  function startEditing() {
    if (!currentUser) return
    setEditName(currentUser.name)
    setEditInstitution(currentUser.institution ?? '')
    setEditBio(currentUser.bio ?? '')
    setEditFavElement(currentUser.favoriteElement ?? 'C')
    setEditingProfile(true)
  }

  async function saveProfileEdit(event: FormEvent) {
    event.preventDefault()
    if (!currentUser) return
    const res = await activeAuthAdapter.updateProfile(currentUser.id, {
      name: editName,
      institution: editInstitution,
      bio: editBio,
      favoriteElement: editFavElement,
    })
    if (!res.ok || !res.data) {
      toast.error(res.error || 'Could not update profile.')
      return
    }
    setCurrentUser(res.data, false)
    setEditingProfile(false)
    toast.success('Profile updated')
  }

  function handleExport() {
    const json = exportActiveData()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `hanno-x-backup-${currentUser?.name.toLowerCase().replace(/\s+/g, '-') || 'guest'}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Backup downloaded')
  }

  function handleImportFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const result = importActiveData(String(reader.result ?? ''))
      if (result.ok) {
        toast.success(`Imported backup (${result.importedCount ?? 0} custom compounds merged)`)
      } else {
        toast.error(result.error || 'Import failed')
      }
    }
    reader.readAsText(file)
    event.target.value = ''
  }

  return (
    <div className="profile-page">
      <header className="page-header">
        <p className="page-kicker">
          {currentUser ? `ACCOUNT / ${currentUser.role.toUpperCase()}` : t('profile.kicker')}
        </p>
        <h1>{currentUser ? `Welcome, ${currentUser.name}` : t('profile.title')}</h1>
      </header>

      {/* Account Card / Sign-in Panel */}
      <motion.section
        className="account-hub-card"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        {currentUser ? (
          <div className="account-signed-in">
            <div className="account-avatar-lg">{getInitials(currentUser.name)}</div>
            <div className="account-meta">
              <div className="account-meta-top">
                <h2>{currentUser.name}</h2>
                <span className="account-provider-pill">
                  <UserCheck size={12} /> {currentUser.provider === 'local' ? 'Local account (Supabase-ready)' : 'Synced'}
                </span>
              </div>
              <p className="account-subline">
                {currentUser.email}
                {currentUser.institution ? ` · ${currentUser.institution}` : ''}
                {currentUser.favoriteElement ? ` · Fav element: ${currentUser.favoriteElement}` : ''}
              </p>
              {currentUser.bio && <p className="account-bio">{currentUser.bio}</p>}
            </div>
            <div className="account-actions">
              <button type="button" className="button secondary small" onClick={startEditing}>
                <Edit3 size={14} /> Edit profile
              </button>
              <button
                type="button"
                className="button secondary small"
                onClick={() => {
                  signOut()
                  toast.success('Signed out')
                }}
              >
                <LogOut size={14} /> Sign out
              </button>
            </div>
          </div>
        ) : (
          <div className="account-auth-split">
            <div className="account-auth-pitch">
              <span className="companion-eyebrow">HANNO X · PERSONAL WORKSPACE</span>
              <h2>Create your free chemistry companion account</h2>
              <p>
                Save your custom 3D compounds, bookmark molecules for exams, write personal study notes, and export your lab library anytime.
              </p>
              <div className="account-benefit-list">
                <span><Sparkles size={14} /> Private per-account custom compounds</span>
                <span><Bookmark size={14} /> Molecule bookmarks & study notes</span>
                <span><Download size={14} /> One-click JSON backup & restore</span>
              </div>
              <small className="account-sync-hint">
                {isSupabaseConfigured()
                  ? 'Supabase environment detected — local-first sync active.'
                  : 'Stored safely in this browser now, designed to connect to Supabase Auth later.'}
              </small>
            </div>

            <form className="account-auth-form" onSubmit={handleAuthSubmit}>
              <div className="auth-mode-tabs">
                <button
                  type="button"
                  className={authMode === 'signup' ? 'active' : ''}
                  onClick={() => setAuthMode('signup')}
                >
                  <UserPlus size={14} /> Create account
                </button>
                <button
                  type="button"
                  className={authMode === 'signin' ? 'active' : ''}
                  onClick={() => setAuthMode('signin')}
                >
                  <LogIn size={14} /> Sign in
                </button>
              </div>

              {authMode === 'signup' && (
                <div className="auth-row-two">
                  <label>
                    <span>Full name</span>
                    <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
                  </label>
                  <label>
                    <span>Study role</span>
                    <select value={role} onChange={(e) => setRole(e.target.value as StudyRole)}>
                      <option value="student">Student</option>
                      <option value="researcher">Researcher</option>
                      <option value="educator">Educator</option>
                      <option value="enthusiast">Enthusiast</option>
                    </select>
                  </label>
                </div>
              )}

              <label>
                <span>Email</span>
                <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@ejust.edu.eg" />
              </label>

              <label>
                <span>Password</span>
                <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimum 6 characters" minLength={6} />
              </label>

              {authMode === 'signup' && (
                <label>
                  <span>University / School (optional)</span>
                  <input value={institution} onChange={(e) => setInstitution(e.target.value)} placeholder="e.g. E-JUST · FoE" />
                </label>
              )}

              <button type="submit" className="button primary" disabled={authBusy}>
                {authMode === 'signup' ? 'Create Hanno X Account' : 'Sign in'}
              </button>
            </form>
          </div>
        )}

        {editingProfile && currentUser && (
          <form className="account-edit-drawer" onSubmit={saveProfileEdit}>
            <div className="auth-row-two">
              <label>
                <span>Display name</span>
                <input required value={editName} onChange={(e) => setEditName(e.target.value)} />
              </label>
              <label>
                <span>Favorite element</span>
                <input value={editFavElement} onChange={(e) => setEditFavElement(e.target.value)} maxLength={2} placeholder="C" />
              </label>
            </div>
            <label>
              <span>Institution</span>
              <input value={editInstitution} onChange={(e) => setEditInstitution(e.target.value)} placeholder="E-JUST, Faculty of Engineering" />
            </label>
            <label>
              <span>Short bio</span>
              <textarea rows={2} value={editBio} onChange={(e) => setEditBio(e.target.value)} placeholder="Studying organic chemistry & materials…" />
            </label>
            <div className="account-edit-actions">
              <button type="button" className="button secondary small" onClick={() => setEditingProfile(false)}>Cancel</button>
              <button type="submit" className="button primary small">Save profile</button>
            </div>
          </form>
        )}
      </motion.section>

      {/* Companion Stats Strip */}
      <div className="companion-stats-strip">
        <div>
          <span>Completed Labs</span>
          <strong>{completed}/{total}</strong>
        </div>
        <div>
          <span>Custom Compounds</span>
          <strong>{activeBucket.customMolecules.length}</strong>
        </div>
        <div>
          <span>Saved Molecules</span>
          <strong>{activeBucket.bookmarks.length}</strong>
        </div>
        <div>
          <span>Study Notes</span>
          <strong>{noteEntries.length}</strong>
        </div>
      </div>

      {/* Seamless editorial Dazai companion hero */}
      <motion.section
        className="profile-companion-card"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      >
        <span className="ref-modal-accent-bar" aria-hidden="true" />
        <div className="profile-companion-copy">
          <span className="companion-eyebrow">DAZAI-SAN · {t('profile.dazaiTag')}</span>
          <h2>{t('profile.keepLearning')}</h2>
          <p>{subtitle}</p>
          <div className="companion-meta">
            <div className="companion-progress-pill">
              <span>{percent}%</span>
              <div className="companion-mini-track">
                <i style={{ width: `${percent}%` }} />
              </div>
              <small>{completed}/{total}</small>
            </div>
            <Link className="button primary" to="/laboratory">
              <FlaskConical size={16} /> {t('profile.continueBtn')} <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
        <div className="profile-companion-visual">
          <img src="/dazaihome.png" alt="Dazai-san encouraging you to keep learning" />
        </div>
      </motion.section>

      {/* Account Workspace Tabs */}
      <div className="profile-tabs" role="tablist">
        <button type="button" className={activeTab === 'overview' ? 'active' : ''} onClick={() => setActiveTab('overview')}>
          <ShieldCheck size={15} /> Lab Record & Custom Compounds
        </button>
        <button type="button" className={activeTab === 'saved' ? 'active' : ''} onClick={() => setActiveTab('saved')}>
          <Bookmark size={15} /> Bookmarks ({bookmarkedMolecules.length})
        </button>
        <button type="button" className={activeTab === 'notes' ? 'active' : ''} onClick={() => setActiveTab('notes')}>
          <NotebookPen size={15} /> Study Notes ({noteEntries.length})
        </button>
      </div>

      {activeTab === 'overview' && (
        <div className="profile-grid">
          <section className="activity-list">
            <h2>{t('chem.unlockedLibrary')}</h2>
            {unlockedExperiments.length ? (
              <div className="unlocked-chip-grid">
                {unlockedExperiments.map((exp) => (
                  <button
                    type="button"
                    key={exp.id}
                    className="unlocked-molecule-chip"
                    onClick={() => setInspecting(exp)}
                  >
                    <ShieldCheck size={14} />
                    <strong>{exp.formula}</strong>
                    <span>{chemistryDetails[exp.id].hybridization}</span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="muted-empty">{t('chem.noneUnlocked')}</p>
            )}
          </section>

          <section className="activity-list">
            <div className="section-inline-head">
              <h2>My Custom Compounds</h2>
              <Link to="/molecules" className="inline-action-link"><Plus size={14} /> Add new</Link>
            </div>
            {activeBucket.customMolecules.length ? (
              <div className="custom-summary-list">
                {activeBucket.customMolecules.map((cm) => (
                  <div key={cm.id} className="custom-summary-row">
                    <div>
                      <strong>{cm.name}</strong>
                      <span>{cm.formula} · {cm.atoms} atoms · {cm.molarMass || cm.category}</span>
                    </div>
                    <button
                      type="button"
                      className="editor-del-btn"
                      onClick={() => {
                        deleteCustomMolecule(cm.id)
                        toast.success(`Deleted ${cm.name}`)
                      }}
                      title="Delete compound"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="muted-empty">No custom compounds yet. Head to the Molecules page to add your own!</p>
            )}
          </section>

          <section className="profile-settings">
            <h2>Data & Backup</h2>
            <p>{t('profile.privacyDesc')}</p>
            <div className="data-action-stack">
              <button type="button" onClick={handleExport}>
                <Download size={14} /> Export account backup (JSON)
              </button>
              <button type="button" onClick={() => fileInputRef.current?.click()}>
                <Upload size={14} /> Import backup (JSON)
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                hidden
                onChange={handleImportFile}
              />
              <button type="button" onClick={reset}>
                <RotateCcw size={14} /> {t('profile.resetBtn')}
              </button>
            </div>
          </section>
        </div>
      )}

      {activeTab === 'saved' && (
        <section className="profile-tab-panel">
          {bookmarkedMolecules.length ? (
            <div className="saved-molecule-grid">
              {bookmarkedMolecules.map((m) => (
                <Link key={m.id} to="/molecules" className="saved-molecule-item">
                  <strong>{m.formula}</strong>
                  <span>{m.name}</span>
                  <small>{m.geometry}</small>
                </Link>
              ))}
            </div>
          ) : (
            <p className="muted-empty">You haven’t bookmarked any molecules yet. Open the Molecules page and tap the bookmark icon on compounds you want quick access to.</p>
          )}
        </section>
      )}

      {activeTab === 'notes' && (
        <section className="profile-tab-panel">
          {noteEntries.length ? (
            <div className="study-notes-list">
              {noteEntries.map(([id, text]) => {
                const mol = allMolecules.find((m) => m.id === id)
                return (
                  <article key={id} className="study-note-card">
                    <div>
                      <strong>{mol ? `${mol.name} (${mol.formula})` : id}</strong>
                      <p>{text}</p>
                    </div>
                  </article>
                )
              })}
            </div>
          ) : (
            <p className="muted-empty">No study notes yet. Open any molecule in the Molecules library to write personal revision notes.</p>
          )}
        </section>
      )}

      <ChemistryDetailsModal experiment={inspecting} onClose={() => setInspecting(null)} />
    </div>
  )
}
