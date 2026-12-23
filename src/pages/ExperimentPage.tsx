import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { experiments } from '../data/experiments'
import { ExperimentWorkspace } from '../features/laboratory/ExperimentWorkspace'

export default function ExperimentPage() {
  const { experimentId } = useParams()
  const experiment = experiments.find((item) => item.id === experimentId) ?? experiments[0]
  const { t, i18n } = useTranslation()
  const rawLang = i18n.resolvedLanguage || 'en'
  const language: 'en' | 'ar' | 'ja' = rawLang === 'ar' || rawLang === 'ja' ? rawLang : 'en'

  return (
    <div className="experiment-page">
      <div className="experiment-heading">
        <Link to="/laboratory"><ArrowLeft size={16} />{t('common.back')}</Link>
        <span>{t('lab.experiment')} {experiment.number}</span>
        <h1>{experiment.title[language]} <b>{experiment.formula}</b></h1>
        <p>{experiment.description[language]}</p>
      </div>
      <ExperimentWorkspace experiment={experiment} />
    </div>
  )
}
