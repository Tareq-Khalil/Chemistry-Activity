import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'framer-motion'
import { Atom, Compass, Droplets, Flame, Layers, Scale, ShieldCheck, X } from 'lucide-react'
import type { ExperimentDefinition } from '../data/experiments'
import { chemistryDetails } from '../data/chemistryDetails'

interface Props {
  experiment: ExperimentDefinition | null
  onClose: () => void
}

export function ChemistryDetailsModal({ experiment, onClose }: Props) {
  const { t, i18n } = useTranslation()
  const rawLang = i18n.resolvedLanguage || 'en'
  const lang: 'en' | 'ar' | 'ja' = rawLang === 'ar' || rawLang === 'ja' ? rawLang : 'en'

  useEffect(() => {
    if (!experiment) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [experiment, onClose])

  const detail = experiment ? chemistryDetails[experiment.id] : null

  const modal = (
    <AnimatePresence>
      {experiment && detail && (
        <motion.div
          className="profile-modal-backdrop"
          role="presentation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose()
          }}
        >
          <motion.section
            className="chem-dossier-modal"
            role="dialog"
            aria-modal="true"
            aria-label={`${experiment.formula} chemistry details`}
            initial={{ opacity: 0, scale: 0.93, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
          >
            <span className="ref-modal-accent-bar" aria-hidden="true" />
            <button
              type="button"
              className="ref-modal-close"
              onClick={onClose}
              aria-label={t('common.close')}
            >
              <X size={18} />
            </button>

            <header className="chem-dossier-header">
              <div className="chem-dossier-formula">{detail.formula}</div>
              <div>
                <span className="chem-unlocked-pill">
                  <ShieldCheck size={13} /> {t('chem.unlocked')}
                </span>
                <h2>{experiment.title[lang]}</h2>
                <p>{detail.geometry} · {detail.hybridization}</p>
              </div>
            </header>

            <div className="chem-hybrid-callout">
              <span><Atom size={14} /> {t('chem.hybridization')}</span>
              <strong>{detail.hybridization}</strong>
              <p>{detail.hybridizationNote}</p>
            </div>

            <div className="chem-stats-grid">
              <div>
                <span><Compass size={13} /> {t('chem.bondAngle')}</span>
                <strong>{detail.bondAngle}</strong>
              </div>
              <div>
                <span><Layers size={13} /> {t('chem.sigmaPi')}</span>
                <strong>{detail.sigmaPi}</strong>
              </div>
              <div>
                <span><Droplets size={13} /> {t('chem.polarity')}</span>
                <strong>{detail.polarity}</strong>
              </div>
              <div>
                <span>{t('chem.lonePairs')}</span>
                <strong>{detail.lonePairs}</strong>
              </div>
              <div>
                <span>{t('chem.electronGeometry')}</span>
                <strong>{detail.electronGeometry}</strong>
              </div>
              <div>
                <span>{t('chem.bondLength')}</span>
                <strong>{detail.bondLength}</strong>
              </div>
              <div>
                <span><Scale size={13} /> {t('chem.molarMass')}</span>
                <strong>{detail.molarMass}</strong>
              </div>
              <div>
                <span><Flame size={13} /> {t('chem.boilingPoint')}</span>
                <strong>{detail.boilingPoint}</strong>
              </div>
            </div>

            <p className="chem-dossier-summary">{detail.summary[lang]}</p>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  )

  return typeof document !== 'undefined' ? createPortal(modal, document.body) : null
}
