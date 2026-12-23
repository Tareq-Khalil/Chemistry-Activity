import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowUpRight, LockKeyhole } from 'lucide-react'
import { experiments } from '../data/experiments'
import { useAppStore } from '../store/useAppStore'

export default function LaboratoryPage() {
  const { i18n } = useTranslation()
  const progress = useAppStore((state) => state.progress)
  const language = (i18n.resolvedLanguage || 'en') as 'en'|'ar'|'ja'
  return (
    <div className="laboratory-page">
      <header className="page-header">
        <p className="page-kicker">LABORATORY / ACTIVE MODULES</p>
        <h1>Molecular laboratory</h1>
        <p>Four guided experiences, each with the same camera, mouse, and touch controls.</p>
      </header>
      <div className="lab-layout">
        <aside className="lab-status">
          <span>System status</span>
          <strong><i /> Ready</strong>
          <dl><div><dt>Modules</dt><dd>04</dd></div><div><dt>Completed</dt><dd>{Object.values(progress).filter((item) => item.completed).length}/04</dd></div></dl>
        </aside>
        <section className="experiment-grid" aria-label="Available experiments">
          {experiments.map((experiment) => {
            const completed = progress[experiment.id]?.completed
            return (
              <article className="experiment-card" key={experiment.id}>
                <div className="experiment-card-top"><span>{experiment.number}</span><span className={completed ? 'status complete' : 'status'}>{completed ? 'Complete' : 'Available'}</span></div>
                <div className="formula-panel"><strong>{experiment.formula}</strong><span>{experiment.topic}</span></div>
                <h2>{experiment.title[language]}</h2>
                <p>{experiment.description[language]}</p>
                <div className="experiment-meta"><span>{experiment.difficulty}</span><span>{experiment.duration} min</span></div>
                <Link className="button card-button" to={`/laboratory/${experiment.id}`}>{completed ? 'Open again' : 'Start experiment'}<ArrowUpRight size={17} /></Link>
              </article>
            )
          })}
        </section>
      </div>
    </div>
  )
}
