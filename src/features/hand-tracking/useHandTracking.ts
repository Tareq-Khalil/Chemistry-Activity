import { useCallback, useEffect, useRef, useState } from 'react'
import type { NormalizedLandmark } from '@mediapipe/tasks-vision'

export interface HandPoint { x:number; y:number }

export interface HandFrame {
  id: string
  tip: HandPoint
  pinch: number
  visible: boolean
  landmarks: NormalizedLandmark[]
}

export type TrackingErrorCode =
  | 'camera-unavailable'
  | 'permission-denied'
  | 'camera-missing'
  | 'model-download'
  | 'engine-init'
  | 'insecure-context'
  | 'unknown'

export function useHandTracking() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const workerRef = useRef<Worker|null>(null)
  const streamRef = useRef<MediaStream|null>(null)
  const busyRef = useRef(false)
  const engineReadyRef = useRef(false)
  const [status,setStatus] = useState<'idle'|'starting'|'searching'|'tracking'|'denied'|'error'>('idle')
  const [hands,setHands] = useState<HandFrame[]>([])
  const [latency,setLatency] = useState(0)
  const [modelStatus,setModelStatus] = useState<'idle'|'downloading'|'cached'|'ready'|'error'>('idle')
  const [error,setError] = useState<{code:TrackingErrorCode;message:string}|null>(null)
  const animationRef = useRef<number|null>(null)
  const stoppedRef = useRef(false)

  useEffect(() => () => {
    stoppedRef.current = true
    if (animationRef.current !== null) cancelAnimationFrame(animationRef.current)
    streamRef.current?.getTracks().forEach(track => track.stop())
    workerRef.current?.terminate()
  }, [])

  const start = useCallback(async () => {
    stoppedRef.current = true
    if (animationRef.current !== null) cancelAnimationFrame(animationRef.current)
    animationRef.current = null
    streamRef.current?.getTracks().forEach(track => track.stop())
    streamRef.current = null
    workerRef.current?.terminate()
    workerRef.current = null
    engineReadyRef.current = false
    busyRef.current = false
    setHands([])
    if (videoRef.current) videoRef.current.srcObject = null
    stoppedRef.current = false
    setError(null)
    if (!window.isSecureContext) {
      const next = {code:'insecure-context' as const,message:'Camera access requires HTTPS or localhost.'}
      setError(next)
      setStatus('error')
      return false
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      const next = {code:'camera-unavailable' as const,message:'This browser does not provide camera access.'}
      setError(next)
      setStatus('error')
      return false
    }
    setStatus('starting')
    try {
      setModelStatus('downloading')
      const modelUrl = import.meta.env.VITE_HAND_MODEL_URL || '/models/hand_landmarker.task'
      const modelBuffer = await loadModel(modelUrl)
      setModelStatus('ready')
      const stream = await navigator.mediaDevices.getUserMedia({
        video:{ width:{ideal:640}, height:{ideal:360}, frameRate:{ideal:30}, facingMode:'user' },
        audio:false,
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      } else {
        stream.getTracks().forEach(track => track.stop())
        throw new Error('Camera preview was not mounted.')
      }

      const worker = new Worker(new URL('../../workers/hand.worker.ts', import.meta.url), { type:'module' })
      workerRef.current = worker
      worker.onmessage = (event) => {
        if (event.data.type === 'ready') {
          engineReadyRef.current = true
          setStatus('searching')
        }
        if (event.data.type === 'error') {
          engineReadyRef.current = false
          busyRef.current = false
          setHands([])
          if (animationRef.current !== null) cancelAnimationFrame(animationRef.current)
          animationRef.current = null
          const next = {code:'engine-init' as const,message:event.data.message || 'The hand-tracking engine could not initialize.'}
          setError(next)
          setStatus('error')
        }
        if (event.data.type === 'no-hand') {
          busyRef.current = false
          setLatency(event.data.latency)
          setStatus('searching')
          setHands([])
        }
        if (event.data.type === 'latency') {
          busyRef.current = false
          setLatency(event.data.latency)
        }
        if (event.data.type === 'landmarks') {
          busyRef.current = false
          setLatency(event.data.latency)
          const nextHands: HandFrame[] = event.data.hands.flatMap(
            (hand: { id: string; landmarks: NormalizedLandmark[] }) => {
              const { landmarks } = hand
              if (landmarks.length <= 8) return []
              const thumb = landmarks[4]
              const index = landmarks[8]
              return [{
                id: hand.id,
                tip: { x: 1 - index.x, y: index.y },
                pinch: Math.hypot(thumb.x - index.x, thumb.y - index.y),
                visible: true,
                landmarks,
              }]
            },
          )
          setStatus(nextHands.length ? 'tracking' : 'searching')
          setHands(nextHands)
        }
      }
      worker.onerror = (event) => {
        engineReadyRef.current = false
        busyRef.current = false
        setHands([])
        if (animationRef.current !== null) cancelAnimationFrame(animationRef.current)
        animationRef.current = null
        setError({code:'engine-init',message:event.message || 'The hand-tracking worker stopped unexpectedly.'})
        setStatus('error')
      }
      worker.postMessage({
        type:'init',
        modelBuffer,
      }, modelBuffer instanceof ArrayBuffer ? [modelBuffer] : [])

      const sendFrame = async () => {
        if (stoppedRef.current) return
        const video = videoRef.current
        const activeWorker = workerRef.current
        if (!video || !activeWorker || !engineReadyRef.current || video.readyState < 2 || busyRef.current) {
          animationRef.current=requestAnimationFrame(sendFrame)
          return
        }
        try {
          busyRef.current = true
          const bitmap = await createImageBitmap(video)
          if (stoppedRef.current || workerRef.current !== activeWorker) {
            bitmap.close()
            busyRef.current = false
            return
          }
          activeWorker.postMessage({ type:'frame', bitmap }, [bitmap])
        } catch (error) {
          busyRef.current = false
          if (!stoppedRef.current) {
            setError({code:'engine-init',message:error instanceof Error ? error.message : 'The camera frame could not be processed.'})
            setStatus('error')
          }
        }
        if (!stoppedRef.current) animationRef.current=requestAnimationFrame(sendFrame)
      }
      animationRef.current=requestAnimationFrame(sendFrame)
      return true
    } catch (error) {
      const name = error instanceof DOMException ? error.name : ''
      if (name === 'NotAllowedError') {
        setError({code:'permission-denied',message:'Camera permission was denied. Allow camera access in browser settings, then retry.'})
        setStatus('denied')
      } else if (name === 'NotFoundError') {
        setError({code:'camera-missing',message:'No camera device was found.'})
        setStatus('error')
      } else if (error instanceof Error && error.message.toLowerCase().includes('model')) {
        setError({code:'model-download',message:error.message})
        setStatus('error')
      } else {
        setError({code:'unknown',message:error instanceof Error ? error.message : 'The camera or hand-tracking engine could not start.'})
        setStatus('error')
      }
      return false
    }
  }, [])

  const stop = useCallback(() => {
    stoppedRef.current=true
    if (animationRef.current!==null) cancelAnimationFrame(animationRef.current)
    animationRef.current = null
    engineReadyRef.current = false
    busyRef.current = false
    streamRef.current?.getTracks().forEach(track => track.stop())
    streamRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null
    workerRef.current?.terminate()
    workerRef.current = null
    setHands([])
    setStatus('idle')
  }, [])

  return { videoRef, status, hands, latency, modelStatus, error, start, stop }
}

async function loadModel(url:string) {
  const cached = await readModelCache()
  if (cached) return cached
  const response=await fetch(url)
  if (!response.ok) throw new Error(`Hand model download failed (${response.status})`)
  const buffer=await response.arrayBuffer()
  await writeModelCache(buffer)
  return buffer
}

function openModelCache() {
  return new Promise<IDBDatabase>((resolve,reject)=>{
    const request=indexedDB.open('atoms-hand-model',1)
    request.onupgradeneeded=()=>request.result.createObjectStore('assets')
    request.onerror=()=>reject(request.error)
    request.onsuccess=()=>resolve(request.result)
  })
}

async function readModelCache() {
  try {
    const database=await openModelCache()
    return await new Promise<ArrayBuffer|null>((resolve,reject)=>{
      const request=database.transaction('assets','readonly').objectStore('assets').get('hand-landmarker')
      request.onsuccess=()=>resolve(request.result instanceof ArrayBuffer?request.result:null)
      request.onerror=()=>reject(request.error)
    })
  } catch {
    return null
  }
}

async function writeModelCache(buffer:ArrayBuffer) {
  try {
    const database=await openModelCache()
    await new Promise<void>((resolve,reject)=>{
      const transaction=database.transaction('assets','readwrite')
      transaction.objectStore('assets').put(buffer,'hand-landmarker')
      transaction.oncomplete=()=>resolve()
      transaction.onerror=()=>reject(transaction.error)
    })
  } catch {
    // The model remains usable even if browser storage is unavailable.
  }
}
