/// <reference lib="webworker" />

import { FilesetResolver, HandLandmarker, type NormalizedLandmark } from '@mediapipe/tasks-vision'

let landmarker: HandLandmarker | null = null
const localWasmPath = import.meta.env.DEV
  ? '/src/assets/mediapipe/wasm'
  : '/mediapipe/wasm'
const wasmCandidates = [
  localWasmPath,
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/wasm',
]

async function createLandmarker(modelBuffer: ArrayBuffer) {
  let lastError: unknown = null
  const attempts: string[] = []
  for (const wasmPath of wasmCandidates) {
    try {
      const vision = await FilesetResolver.forVisionTasks(wasmPath, true)
      if (wasmPath === localWasmPath && import.meta.env.DEV) {
        vision.wasmBinaryPath = vision.wasmBinaryPath.replace(
          '/src/assets/mediapipe/wasm',
          '/mediapipe/wasm',
        )
      }
      for (const delegate of ['GPU', 'CPU'] as const) {
        try {
          const delegateVision = {
            ...vision,
            wasmLoaderPath: `${vision.wasmLoaderPath}?delegate=${delegate.toLowerCase()}`,
          }
          return await HandLandmarker.createFromOptions(delegateVision, {
            baseOptions: { modelAssetBuffer: new Uint8Array(modelBuffer), delegate },
            runningMode: 'VIDEO',
            numHands: 2,
            minHandDetectionConfidence: .35,
            minHandPresenceConfidence: .3,
            minTrackingConfidence: .3,
          })
        } catch (error) {
          lastError = error
          attempts.push(`${delegate} initialization: ${error instanceof Error ? error.message : String(error)}`)
        }
      }
    } catch (error) {
      lastError = error
      attempts.push(`WASM at ${wasmPath}: ${error instanceof Error ? error.message : String(error)}`)
    }
  }
  const reason = lastError instanceof Error ? lastError.message : 'MediaPipe WASM initialization failed.'
  throw new Error(`${reason}${attempts.length ? ` (${attempts.join('; ')})` : ''}`)
}

self.onmessage = async (event: MessageEvent<{ type:'init'; modelBuffer:ArrayBuffer } | { type:'frame'; bitmap:ImageBitmap }>) => {
  if (event.data.type === 'init') {
    try {
      landmarker = await createLandmarker(event.data.modelBuffer)
      self.postMessage({ type:'ready' })
    } catch (error) {
      self.postMessage({ type:'error', message:error instanceof Error ? error.message : String(error) })
    }
    return
  }

  if (event.data.type === 'frame' && landmarker) {
    const start = performance.now()
    const result = landmarker.detectForVideo(event.data.bitmap, start)
    event.data.bitmap.close()
    const hands = result.landmarks.flatMap((landmarks, index) => {
      if (landmarks.length <= 8) return []
      return [{
        id: result.handedness[index]?.[0]?.categoryName ?? `Hand ${index + 1}`,
        landmarks: landmarks as NormalizedLandmark[],
      }]
    })
    if (hands.length) {
      self.postMessage({ type:'landmarks', hands, latency:performance.now()-start })
    } else {
      self.postMessage({ type:'no-hand', latency:performance.now()-start })
    }
  }
}
