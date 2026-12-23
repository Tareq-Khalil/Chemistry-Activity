import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowUpRight, BookOpen, Lock, ShieldCheck } from 'lucide-react'
import { experiments, type ExperimentDefinition } from '../data/experiments'
import { chemistryDetails } from '../data/chemistryDetails'
import { ChemistryDetailsModal } from '../components/ChemistryDetailsModal'
import { useAppStore } from '../store/useAppStore'

export default function LaboratoryPage() {
  const { t, i18n } = useTranslation()
  const progress = useAppStore((state) => state.progress)
  const [inspecting, setInspecting] = useState<ExperimentDefinition | null>(null)
  const rawLang = i18n.resolvedLanguage || 'en'
  const language: 'en' | 'ar' | 'ja' = rawLang === 'ar' || rawLang === 'ja' ? rawLang : 'en'
  const moduleCount = experiments.length
  const completedCount = Object.values(progress).filter((item) => item.completed).length

  return (
    <div className="laboratory-page">
      <header className="page-header">
        <p className="page-kicker">{t('lab.kicker')}</p>
        <h1>{t('lab.title')}</h1>
        <p>{t('lab.subtitle')}</p>
      </header>
      <div className="lab-layout">
        <aside className="lab-status">
          <span>{t('lab.statusLabel')}</span>
          <strong><i /> {t('lab.ready')}</strong>
          <dl>
            <div><dt>{t('lab.modules')}</dt><dd>{String(moduleCount).padStart(2, '0')}</dd></div>
            <div><dt>{t('lab.completed')}</dt><dd>{completedCount}/{String(moduleCount).padStart(2, '0')}</dd></div>
          </dl>
        </aside>
        <section className="experiment-grid" aria-label={t('lab.title')}>
          {experiments.map((experiment) => {
            const completed = Boolean(progress[experiment.id]?.completed)
            const detail = chemistryDetails[experiment.id]
            return (
              <article className={`experiment-card ${completed ? 'is-unlocked' : ''}`} key={experiment.id}>
                <div className="experiment-card-top">
                  <span>{experiment.number}</span>
                  <span className={completed ? 'status complete' : 'status locked'}>
                    {completed
                      ? <><ShieldCheck size={12} /> {t('chem.unlocked')}</>
                      : <><Lock size={11} /> {t('chem.locked')}</>}
                  </span>
                </div>
                <div className="formula-panel">
                  <strong>{experiment.formula}</strong>
                  <span>{completed ? `${detail.hybridization} · ${detail.bondAngle}` : experiment.topic}</span>
                </div>
                <h2>{experiment.title[language]}</h2>
                <p>{experiment.description[language]}</p>
                <div className="experiment-meta">
                  <span>{experiment.difficulty}</span>
                  <span>{experiment.duration} {t('lab.min')}</span>
                </div>
                <div className="experiment-card-actions">
                  <Link className="button card-button" to={`/laboratory/${experiment.id}`}>
                    {completed ? t('lab.openAgain') : t('lab.start')}
                    <ArrowUpRight size={17} />
                  </Link>
                  {completed && (
                    <button
                      type="button"
                      className="button secondary card-inspect-btn"
                      onClick={() => setInspecting(experiment)}
                    >
                      <BookOpen size={15} /> {t('chem.inspectBtn')}
                    </button>
                  )}
                </div>
              </article>
            )
          })}
        </section>
      </div>
      <ChemistryDetailsModal experiment={inspecting} onClose={() => setInspecting(null)} />
    </div>
  )
}
