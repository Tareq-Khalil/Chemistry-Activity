import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, X, RotateCcw, Video, MousePointer2, LoaderCircle } from 'lucide-react'
import type { ExperimentDefinition } from '../../data/experiments'
import { useAppStore } from '../../store/useAppStore'
import { useHandTracking } from '../hand-tracking/useHandTracking'
import { MoleculeEngine, type EngineProgress } from './MoleculeEngine'

export function ExperimentWorkspace({ experiment }: { experiment: ExperimentDefinition }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const engineRef = useRef<MoleculeEngine|null>(null)
  const [control, setControl] = useState<'mouse'|'camera'>('mouse')
  const [hint, setHint] = useState(false)
  const [complete, setComplete] = useState(false)
  const [progress, setProgress] = useState<EngineProgress>({
    grabbed:false,
    placed:0,
    total: experiment.id==='binary'?3:experiment.id==='methane'?4:2,
    binary:'000',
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

  useEffect(() => {
    if (!engineRef.current) return
    if (control === 'camera' && tracking.hand) {
      engineRef.current.setHand({
        x:tracking.hand.tip.x,
        y:tracking.hand.tip.y,
        pinch:tracking.hand.pinch,
        visible:tracking.hand.visible,
      })
    } else {
      engineRef.current.setHand(null)
    }
  }, [control, tracking.hand])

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
    tracking.modelStatus === 'downloading' ? 'Downloading hand-tracking model'
      : tracking.status === 'starting' ? 'Starting camera'
      : tracking.status === 'searching' ? 'Show your hand to the camera'
      : tracking.status === 'tracking' ? 'Hand detected'
        : tracking.status === 'denied' ? 'Permission denied'
          : tracking.status === 'error' ? 'Tracking unavailable'
            : 'Waiting for camera'

  return (
    <div className="workspace">
      <div className="workspace-toolbar">
        <div className="control-switch" aria-label="Input method">
          <button type="button" className={control==='mouse'?'active':''} onClick={useMouse}><MousePointer2 size={16}/>Mouse / touch</button>
          <button type="button" className={control==='camera'?'active':''} onClick={startCamera}><Video size={16}/>Camera</button>
        </div>
        <div className="workspace-actions">
          <button type="button" onClick={() => setHint((value)=>!value)}>Hint</button>
          <button type="button" onClick={reset} aria-label="Reset experiment"><RotateCcw size={16}/></button>
          <button type="button" onClick={() => navigate('/laboratory')} aria-label="Exit laboratory"><X size={16}/></button>
        </div>
      </div>
      {control==='camera'&&(
        <video ref={tracking.videoRef} className="tracking-preview" autoPlay muted playsInline aria-label="Local camera preview"/>
      )}
      {control==='camera'&&(tracking.status==='starting'||tracking.status==='idle')&&(
        <div className="tracking-status"><LoaderCircle size={15} className="spin"/> {statusLabel}</div>
      )}
      {control==='camera'&&tracking.status==='tracking'&&(
        <div className="tracking-status is-live"><span/> {statusLabel}<b>{tracking.latency} ms</b></div>
      )}
      {(tracking.status==='denied'||tracking.status==='error')&&control==='camera'&&(
        <div className="tracking-error">
          <strong>{tracking.status==='denied'?'Camera permission denied':'Hand tracking unavailable'}</strong>
          <p>{tracking.error?.message||'Continue with mouse or touch. No camera frames leave this device.'}</p>
          <button type="button" onClick={startCamera}>Retry camera</button>
        </div>
      )}
      <div className="progress-dial" aria-label={`${progress.placed} of ${progress.total} atoms placed`}>
        <span>{String(progress.placed).padStart(2,'0')}</span><i>/ {String(progress.total).padStart(2,'0')}</i>
      </div>
      <canvas
        ref={canvasRef}
        className="experiment-canvas"
        aria-label={`Interactive workspace for ${experiment.formula}`}
        onPointerDown={(event)=>{
          const rect=event.currentTarget.getBoundingClientRect()
          engineRef.current?.handlePointer(event.clientX-rect.left,event.clientY-rect.top,'down')
        }}
        onPointerMove={(event)=>{
          const rect=event.currentTarget.getBoundingClientRect()
          engineRef.current?.handlePointer(event.clientX-rect.left,event.clientY-rect.top,'move')
        }}
        onPointerUp={(event)=>{
          const rect=event.currentTarget.getBoundingClientRect()
          engineRef.current?.handlePointer(event.clientX-rect.left,event.clientY-rect.top,'up')
        }}
        onPointerCancel={(event)=>{
          const rect=event.currentTarget.getBoundingClientRect()
          engineRef.current?.handlePointer(event.clientX-rect.left,event.clientY-rect.top,'up')
        }}
      />
      {hint&&<div className="hint-panel"><strong>Hint</strong><p>{experiment.fact.en}</p></div>}
      {complete&&(
        <div className="completion-panel" role="dialog" aria-modal="true">
          <div className="completion-icon"><Check /></div>
          <p>Experiment complete</p>
          <h2>{experiment.formula}</h2>
          <p>{experiment.fact.en}</p>
          <div className="completion-actions">
            <button type="button" onClick={reset}>Repeat</button>
            <button type="button" onClick={() => navigate('/laboratory')}>Return to laboratory</button>
          </div>
        </div>
      )}
    </div>
  )
}
