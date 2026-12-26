import { useEffect, useRef, useState } from 'react'
import { Camera, CameraOff, Link2, Plus, Sparkles, Trash2 } from 'lucide-react'
import type { MoleculeBond, MoleculeStructure } from '../data/moleculeStructures'
import { useHandTracking } from '../features/hand-tracking/useHandTracking'
import { EDITOR_ELEMENTS, ELEMENT_DATA, getElementColor } from '../lib/chemistryUtils'

interface CameraCompoundDesignerProps {
  structure: MoleculeStructure
  onChange: (next: MoleculeStructure) => void
  onSelectAtom: (index: number | null) => void
}

const WORLD_SPAN = 2.0 // maps [-WORLD_SPAN, WORLD_SPAN] <-> [0.1, 0.9] stage coordinates

function worldToStage(pos: readonly [number, number, number]): { x: number; y: number } {
  return {
    x: 0.5 + pos[0] / (WORLD_SPAN * 2),
    y: 0.5 - pos[1] / (WORLD_SPAN * 2),
  }
}

function stageToWorld(x: number, y: number, z = 0): [number, number, number] {
  const clampedX = Math.max(0.06, Math.min(0.94, x))
  const clampedY = Math.max(0.06, Math.min(0.94, y))
  return [
    Number((((clampedX - 0.5) * WORLD_SPAN * 2)).toFixed(2)),
    Number((((0.5 - clampedY) * WORLD_SPAN * 2)).toFixed(2)),
    Number(z.toFixed(2)),
  ]
}

export function CameraCompoundDesigner({
  structure,
  onChange,
  onSelectAtom,
}: CameraCompoundDesignerProps) {
  const { videoRef, status, hands, error, start, stop } = useHandTracking()
  const stageRef = useRef<HTMLDivElement>(null)
  const grabbedAtomRef = useRef<number | null>(null)
  const [draggingIdx, setDraggingIdx] = useState<number | null>(null)
  const [newElement, setNewElement] = useState('C')
  const [lastPinching, setLastPinching] = useState(false)

  // Move nearest atom when hand pinches
  useEffect(() => {
    const primary = hands[0]
    if (!primary) {
      grabbedAtomRef.current = null
      setLastPinching(false)
      return
    }
    const isPinching = primary.pinch < 0.068
    setLastPinching(isPinching)

    if (!isPinching) {
      grabbedAtomRef.current = null
      return
    }

    if (grabbedAtomRef.current === null) {
      let nearest = -1
      let bestDist = 0.14
      structure.atoms.forEach((atom, idx) => {
        const pt = worldToStage(atom.position)
        const d = Math.hypot(pt.x - primary.tip.x, pt.y - primary.tip.y)
        if (d < bestDist) {
          bestDist = d
          nearest = idx
        }
      })
      if (nearest >= 0) {
        grabbedAtomRef.current = nearest
        onSelectAtom(nearest)
      }
    }

    const grabbed = grabbedAtomRef.current
    if (grabbed !== null && grabbed < structure.atoms.length) {
      const nextPos = stageToWorld(primary.tip.x, primary.tip.y, structure.atoms[grabbed].position[2])
      onChange({
        ...structure,
        atoms: structure.atoms.map((atom, idx) =>
          idx === grabbed ? { ...atom, position: nextPos } : atom,
        ),
      })
    }
  }, [hands, structure, onChange, onSelectAtom])

  // Stop camera when unmounting this tab
  useEffect(() => () => { stop() }, [stop])

  function handleAddAtHandOrCenter() {
    const tip = hands[0]?.tip
    const jitter = (structure.atoms.length % 5 - 2) * 0.06
    const pos = tip
      ? stageToWorld(tip.x, tip.y, 0)
      : stageToWorld(0.5 + jitter, 0.5 - jitter * 0.8, 0)
    const nextAtoms = [...structure.atoms, { element: newElement, position: pos }]
    onChange({ ...structure, atoms: nextAtoms })
    onSelectAtom(nextAtoms.length - 1)
  }

  function handleAutoBondNearby() {
    const bonds: MoleculeBond[] = []
    for (let i = 0; i < structure.atoms.length; i += 1) {
      for (let j = i + 1; j < structure.atoms.length; j += 1) {
        const a = structure.atoms[i].position
        const b = structure.atoms[j].position
        const dist = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
        if (dist <= 1.35) {
          bonds.push({ from: i, to: j, order: 1 })
        }
      }
    }
    onChange({ ...structure, bonds })
  }

  function handleClearBonds() {
    onChange({ ...structure, bonds: [] })
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (draggingIdx === null || !stageRef.current) return
    const rect = stageRef.current.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width
    const y = (event.clientY - rect.top) / rect.height
    const nextPos = stageToWorld(x, y, structure.atoms[draggingIdx]?.position[2] ?? 0)
    onChange({
      ...structure,
      atoms: structure.atoms.map((atom, idx) =>
        idx === draggingIdx ? { ...atom, position: nextPos } : atom,
      ),
    })
  }

  const cameraActive = status === 'starting' || status === 'searching' || status === 'tracking'
  const statusLabel =
    status === 'tracking'
      ? lastPinching
        ? 'Pinching · moving atom'
        : 'Hand detected · pinch near an atom to grab'
      : status === 'searching'
        ? 'Show your hand to the camera'
        : status === 'starting'
          ? 'Starting camera & hand model…'
          : status === 'denied'
            ? 'Camera permission denied — drag with mouse/touch'
            : status === 'error'
              ? error?.message || 'Camera unavailable — drag with mouse/touch'
              : 'Camera off · drag atoms with mouse/touch or turn camera on'

  return (
    <div className="cam-designer">
      <div className="cam-designer-controls">
        {cameraActive ? (
          <button type="button" className="button secondary small" onClick={stop}>
            <CameraOff size={14} /> Stop Camera
          </button>
        ) : (
          <button type="button" className="button primary small" onClick={() => void start()}>
            <Camera size={14} /> Start Camera Hand Control
          </button>
        )}

        <div className="cam-add-group">
          <select value={newElement} onChange={(e) => setNewElement(e.target.value)} aria-label="Element">
            {EDITOR_ELEMENTS.map((sym) => (
              <option key={sym} value={sym}>
                {sym} ({ELEMENT_DATA[sym]?.name ?? sym})
              </option>
            ))}
          </select>
          <button type="button" className="button secondary small" onClick={handleAddAtHandOrCenter}>
            <Plus size={14} /> {hands[0] ? 'Drop at Hand' : 'Place Atom'}
          </button>
        </div>

        <button type="button" className="button secondary small" onClick={handleAutoBondNearby}>
          <Link2 size={14} /> Auto-bond Nearby
        </button>
        <button type="button" className="button secondary small" onClick={handleClearBonds}>
          <Trash2 size={14} /> Clear Bonds
        </button>
      </div>

      <div
        ref={stageRef}
        className={`cam-stage ${cameraActive ? 'is-live' : ''}`}
        onPointerMove={handlePointerMove}
        onPointerUp={() => setDraggingIdx(null)}
        onPointerLeave={() => setDraggingIdx(null)}
      >
        <video
          ref={videoRef}
          className="cam-video"
          muted
          playsInline
          autoPlay
        />

        <div className="cam-stage-grid" aria-hidden="true" />

        {/* Bonds SVG */}
        <svg className="cam-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {structure.bonds.map((bond, i) => {
            const a = structure.atoms[bond.from]
            const b = structure.atoms[bond.to]
            if (!a || !b) return null
            const p1 = worldToStage(a.position)
            const p2 = worldToStage(b.position)
            return (
              <line
                key={i}
                x1={p1.x * 100}
                y1={p1.y * 100}
                x2={p2.x * 100}
                y2={p2.y * 100}
                stroke="rgba(169, 188, 203, 0.88)"
                strokeWidth={bond.order === 3 ? 2.2 : bond.order === 2 ? 1.5 : 0.9}
              />
            )
          })}
        </svg>

        {/* Atoms */}
        {structure.atoms.map((atom, idx) => {
          const pt = worldToStage(atom.position)
          const isHeld = grabbedAtomRef.current === idx || draggingIdx === idx
          return (
            <button
              key={idx}
              type="button"
              className={`cam-atom ${isHeld ? 'held' : ''}`}
              style={{
                left: `${pt.x * 100}%`,
                top: `${pt.y * 100}%`,
                background: getElementColor(atom.element),
              }}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId)
                setDraggingIdx(idx)
                onSelectAtom(idx)
              }}
              title={`#${idx + 1} ${atom.element} — drag or pinch to move`}
            >
              {atom.element}
            </button>
          )
        })}

        {/* Hand fingertip cursors */}
        {hands.map((hand) => (
          <div
            key={hand.id}
            className={`cam-hand-cursor ${hand.pinch < 0.068 ? 'pinching' : ''}`}
            style={{
              left: `${hand.tip.x * 100}%`,
              top: `${hand.tip.y * 100}%`,
            }}
            aria-hidden="true"
          />
        ))}

        <div className="cam-status-bar">
          <Sparkles size={12} />
          <span>{statusLabel}</span>
        </div>
      </div>

      <p className="cam-designer-tip">
        Your custom layout syncs live to the 3D preview on the left. Pinch near any atom to sculpt the shape with your hand, or drag with mouse/touch, then click <strong>Auto-bond Nearby</strong> and <strong>Save Compound</strong>.
      </p>
    </div>
  )
}
