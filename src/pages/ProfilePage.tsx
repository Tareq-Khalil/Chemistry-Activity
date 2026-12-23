import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { ArrowUpRight, FlaskConical, RotateCcw, ShieldCheck } from 'lucide-react'
import { experiments, type ExperimentDefinition } from '../data/experiments'
import { chemistryDetails } from '../data/chemistryDetails'
import { ChemistryDetailsModal } from '../components/ChemistryDetailsModal'
import { useAppStore } from '../store/useAppStore'

export default function ProfilePage() {
  const { t } = useTranslation()
  const progress = useAppStore((state) => state.progress)
  const reset = useAppStore((state) => state.resetProgress)
  const [inspecting, setInspecting] = useState<ExperimentDefinition | null>(null)
  const total = experiments.length
  const completed = Object.values(progress).filter((item) => item.completed).length
  const percent = total ? Math.round((completed / total) * 100) : 0
  const unlockedExperiments = experiments.filter((exp) => progress[exp.id]?.completed)

  const subtitle =
    completed === 0
      ? t('profile.subStart')
      : completed >= total
        ? t('profile.subDone')
        : t('profile.subProgress', { count: total - completed })

  return (
    <div className="profile-page">
      <header className="page-header">
        <p className="page-kicker">{t('profile.kicker')}</p>
        <h1>{t('profile.title')}</h1>
      </header>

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

      <div className="profile-grid">
        <motion.section
          className="profile-summary"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
        >
          <span>{t('profile.guest')}</span>
          <strong>{completed} / {total}</strong>
          <p>{t('profile.completedOf', { percent })}</p>
          <div className="progress-track">
            <motion.i
              initial={{ width: 0 }}
              animate={{ width: `${percent}%` }}
              transition={{ duration: 0.7, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>
        </motion.section>

        <motion.section
          className="activity-list"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.14 }}
        >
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
        </motion.section>

        <motion.section
          className="profile-settings"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.2 }}
        >
          <h2>{t('profile.privacyTitle')}</h2>
          <p>{t('profile.privacyDesc')}</p>
          <button type="button" onClick={reset}>
            <RotateCcw size={14} /> {t('profile.resetBtn')}
          </button>
        </motion.section>
      </div>

      <ChemistryDetailsModal experiment={inspecting} onClose={() => setInspecting(null)} />
    </div>
  )
}
