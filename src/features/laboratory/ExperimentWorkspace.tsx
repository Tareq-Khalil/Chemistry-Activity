import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Check, X, RotateCcw, Video, MousePointer2, LoaderCircle, Sparkles, BookOpen } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import type { ExperimentDefinition } from '../../data/experiments'
import { moleculeStructure } from '../../data/moleculeStructures'
import { chemistryDetails } from '../../data/chemistryDetails'
import { ChemistryDetailsModal } from '../../components/ChemistryDetailsModal'
import { useAppStore } from '../../store/useAppStore'
import { useHandTracking } from '../hand-tracking/useHandTracking'
import { MoleculeEngine, type EngineProgress } from './MoleculeEngine'

export function ExperimentWorkspace({ experiment }: { experiment: ExperimentDefinition }) {
  const { t, i18n } = useTranslation()
  const rawLang = i18n.resolvedLanguage || 'en'
  const language: 'en' | 'ar' | 'ja' = rawLang === 'ar' || rawLang === 'ja' ? rawLang : 'en'

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const engineRef = useRef<MoleculeEngine | null>(null)
  const [control, setControl] = useState<'mouse' | 'camera'>('mouse')
  const [hint, setHint] = useState(false)
  const [complete, setComplete] = useState(false)
  const [showDetails, setShowDetails] = useState(false)
  const detail = chemistryDetails[experiment.id]
  const [progress, setProgress] = useState<EngineProgress>({
    grabbed: false,
    placed: 0,
    total: experiment.id === 'binary'
      ? 3
      : experiment.moleculeId ? moleculeStructure(experiment.moleculeId).bonds.length : 0,
    binary: '000',
  })
  const markAttempt = useAppStore((state) => state.markAttempt)
  const markComplete = useAppStore((state) => state.markComplete)
  const navigate = useNavigate()
  const tracking = useHandTracking()

  useEffect(() => {
    markAttempt(experiment.id)
  }, [experiment.id, markAttempt])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const engine = new MoleculeEngine(
      canvas,
      experiment.id,
      (next) => setProgress(next),
      () => {
        setComplete(true)
        markComplete(experiment.id)
      },
    )
    engineRef.current = engine
    return () => {
      engine.destroy()
      engineRef.current = null
    }
  }, [experiment.id, markComplete])

  const cameraLive =
    control === 'camera' &&
    (tracking.status === 'searching' || tracking.status === 'tracking')

  useEffect(() => {
    const engine = engineRef.current
    if (!engine) return
    engine.setCameraActive(cameraLive)
    const video = tracking.videoRef.current
    if (cameraLive && video && video.videoWidth && video.videoHeight) {
      engine.setVideoAspect(video.videoWidth / video.videoHeight)
    } else if (!cameraLive) {
      engine.setVideoAspect(null)
    }
  }, [cameraLive, tracking.status, tracking.videoRef])

  useEffect(() => {
    const engine = engineRef.current
    if (!engine) return
    const video = tracking.videoRef.current
    if (cameraLive && video && video.videoWidth && video.videoHeight) {
      engine.setVideoAspect(video.videoWidth / video.videoHeight)
    }
    engine.setHands(
      control === 'camera'
        ? tracking.hands.map(({ id, tip, pinch, landmarks }) => ({
            id,
            x: tip.x,
            y: tip.y,
            pinch,
            landmarks,
          }))
        : [],
    )
  }, [control, cameraLive, tracking.hands, tracking.videoRef])

  const reset = () => {
    setComplete(false)
    setHint(false)
    engineRef.current?.reset()
  }

  const startCamera = async () => {
    setControl('camera')
    await tracking.start()
  }

  const useMouse = () => {
    tracking.stop()
    setControl('mouse')
  }

  const statusLabel =
    tracking.modelStatus === 'downloading'
      ? t('lab.cameraDownloading')
      : tracking.status === 'starting'
        ? t('lab.cameraStarting')
        : tracking.status === 'searching'
          ? t('lab.cameraSearching')
          : tracking.status === 'tracking'
            ? t('lab.cameraTracking')
            : tracking.status === 'denied'
              ? t('lab.cameraDenied')
              : tracking.status === 'error'
                ? t('lab.cameraError')
                : t('lab.cameraWaiting')

  const percent = progress.total ? Math.round((progress.placed / progress.total) * 100) : 0

  return (
    <div className={`workspace ${cameraLive ? 'is-camera-bg' : ''}`}>
      {control === 'camera' && (
        <video
          ref={tracking.videoRef}
          className={`workspace-camera-bg ${cameraLive ? 'is-visible' : ''}`}
          autoPlay
          muted
          playsInline
          aria-label="Live camera background"
        />
      )}
      {cameraLive && <div className="workspace-camera-vignette" aria-hidden="true" />}

      <div className="workspace-toolbar">
        <div className="control-switch" aria-label="Input method">
          <button type="button" className={control === 'mouse' ? 'active' : ''} onClick={useMouse}>
            <MousePointer2 size={16} />{t('common.mouse')}
          </button>
          <button type="button" className={control === 'camera' ? 'active' : ''} onClick={startCamera}>
            <Video size={16} />{t('common.camera')}
          </button>
        </div>
        <div className="workspace-actions">
          <button type="button" className={hint ? 'active' : ''} onClick={() => setHint((value) => !value)}>
            <Sparkles size={14} /> {t('common.hint')}
          </button>
          <button type="button" onClick={reset} aria-label={t('common.reset')}>
            <RotateCcw size={16} />
          </button>
          <button type="button" onClick={() => navigate('/laboratory')} aria-label={t('common.returnLab')}>
            <X size={16} />
          </button>
        </div>
      </div>

      {control === 'camera' && (tracking.status === 'starting' || tracking.status === 'idle') && (
        <div className="tracking-status">
          <LoaderCircle size={15} className="spin" /> {statusLabel}
        </div>
      )}
      {control === 'camera' && tracking.status === 'searching' && (
        <div className="tracking-status is-searching">
          <span /> {statusLabel}
        </div>
      )}
      {control === 'camera' && tracking.status === 'tracking' && (
        <div className="tracking-status is-live">
          <span /> {statusLabel} <b>{tracking.latency} ms</b>
        </div>
      )}

      <AnimatePresence>
        {(tracking.status === 'denied' || tracking.status === 'error') && control === 'camera' && (
          <motion.div
            className="tracking-error"
            initial={{ opacity: 0, scale: 0.94, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 8 }}
            transition={{ duration: 0.25 }}
          >
            <strong>{tracking.status === 'denied' ? t('lab.cameraDenied') : t('lab.cameraError')}</strong>
            <p>{tracking.error?.message || t('home.privacy')}</p>
            <button type="button" onClick={startCamera}>{t('lab.retryCamera')}</button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="progress-dial" aria-label={`${progress.placed} / ${progress.total} ${t('lab.bondsLabel')}`}>
        <svg viewBox="0 0 84 84" className="progress-ring" aria-hidden="true">
          <circle cx="42" cy="42" r="37" className="progress-ring-track" />
          <circle
            cx="42"
            cy="42"
            r="37"
            className="progress-ring-fill"
            strokeDasharray={2 * Math.PI * 37}
            strokeDashoffset={2 * Math.PI * 37 * (1 - percent / 100)}
          />
        </svg>
        <span>{String(progress.placed).padStart(2, '0')}</span>
        <i>/ {String(progress.total).padStart(2, '0')}</i>
      </div>

      <canvas
        ref={canvasRef}
        className="experiment-canvas"
        aria-label={`Interactive workspace for ${experiment.formula}`}
      />

      <AnimatePresence>
        {hint && (
          <motion.div
            className="hint-panel"
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.22 }}
          >
            <strong>{t('common.hint')}</strong>
            <p>{experiment.fact[language]}</p>
            <small className="hint-sub">{t('lab.freehandTip')}</small>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {complete && (
          <motion.div
            className="completion-panel"
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, scale: 0.9, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
          >
            <div className="completion-icon"><Check /></div>
            <p className="unlock-kicker">{t('chem.unlocked')}</p>
            <h2>{experiment.formula}</h2>
            <div className="completion-quick-grid">
              <div><span>{t('chem.hybridization')}</span><strong>{detail.hybridization}</strong></div>
              <div><span>{t('chem.bondAngle')}</span><strong>{detail.bondAngle}</strong></div>
              <div><span>{t('chem.polarity')}</span><strong>{detail.polarity}</strong></div>
            </div>
            <p>{experiment.fact[language]}</p>
            <div className="completion-actions">
              <button type="button" onClick={() => setShowDetails(true)}>
                <BookOpen size={14} /> {t('chem.inspectBtn')}
              </button>
              <button type="button" onClick={reset}>{t('common.repeat')}</button>
              <button type="button" className="primary-btn" onClick={() => navigate('/laboratory')}>
                {t('common.returnLab')}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <ChemistryDetailsModal
        experiment={showDetails ? experiment : null}
        onClose={() => setShowDetails(false)}
      />
    </div>
  )
}
