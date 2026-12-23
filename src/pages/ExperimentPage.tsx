import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { experiments } from '../data/experiments'
import { ExperimentWorkspace } from '../features/laboratory/ExperimentWorkspace'
import { useTranslation } from 'react-i18next'

export default function ExperimentPage() {
  const { experimentId } = useParams()
  const experiment = experiments.find((item) => item.id===experimentId) ?? experiments[0]
  const { i18n }=useTranslation()
  const language=(i18n.resolvedLanguage||'en') as 'en'|'ar'|'ja'
  return (
    <div className="experiment-page">
      <div className="experiment-heading">
        <Link to="/laboratory"><ArrowLeft size={16}/>Laboratory</Link>
        <span>EXPERIMENT {experiment.number}</span>
        <h1>{experiment.title[language]} <b>{experiment.formula}</b></h1>
        <p>{experiment.description[language]}</p>
      </div>
      <ExperimentWorkspace experiment={experiment}/>
    </div>
  )
}
