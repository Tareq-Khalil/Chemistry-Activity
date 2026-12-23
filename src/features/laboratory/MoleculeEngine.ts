import type { NormalizedLandmark } from '@mediapipe/tasks-vision'
import type { ExperimentId } from '../../data/experiments'
import { moleculeStructure, type MoleculeAtom, type MoleculeBond } from '../../data/moleculeStructures'
import { chemistryDetails } from '../../data/chemistryDetails'
import { HandGrabController, type PinchingHand } from './HandGrabController'

export interface EngineHand extends PinchingHand {
  landmarks?: NormalizedLandmark[]
}

export interface EngineProgress {
  grabbed: boolean
  placed: number
  total: number
  binary: string
}

type AtomSymbol = MoleculeAtom['element']

interface AtomNode {
  id: number
  symbol: AtomSymbol
  x: number
  y: number
  vx: number
  vy: number
  held: boolean
  heldBy: 'mouse' | string | null
  grabOffsetX: number
  grabOffsetY: number
  pulse: number
  phase: number
  valence: number
  // Required partner bonds derived from the real molecule graph (element -> count + bond order)
  requirements: Map<AtomSymbol, { count: number; order: MoleculeBond['order'] }>
}

interface ActiveBond {
  a: number
  b: number
  order: MoleculeBond['order']
  restLength: number
  flash: number
  age: number
}

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  radius: number
  color: string
}

interface ShockWave {
  x: number
  y: number
  radius: number
  maxRadius: number
  life: number
  maxLife: number
  color: string
}

const TAU = Math.PI * 2
const HAND_CONNECTIONS: ReadonlyArray<readonly [number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
]

// Refined scientific-instrument element palette (calm, high-contrast, non-neon)
const elementPalette: Record<AtomSymbol, { highlight: string; mid: string; core: string; rim: string; glow: string; text: string; electrons: number }> = {
  H: { highlight: '#f4f7fa', mid: '#c4d1de', core: '#5d7389', rim: '#dce7f2', glow: 'rgba(196, 214, 232, 0.48)', text: '#10202e', electrons: 1 },
  O: { highlight: '#f5b5ad', mid: '#c95b52', core: '#632320', rim: '#e69b93', glow: 'rgba(201, 91, 82, 0.52)', text: '#fdf6f5', electrons: 6 },
  C: { highlight: '#b8c4cf', mid: '#566778', core: '#1d2732', rim: '#8fa1b2', glow: 'rgba(128, 150, 170, 0.45)', text: '#f1f5f9', electrons: 4 },
  N: { highlight: '#aec9de', mid: '#4b7ea3', core: '#1e3a52', rim: '#8cb6d6', glow: 'rgba(75, 126, 163, 0.5)', text: '#f2f7fb', electrons: 5 },
  S: { highlight: '#efe0a8', mid: '#c2a24d', core: '#5e4b19', rim: '#dfc57a', glow: 'rgba(194, 162, 77, 0.5)', text: '#1f1a0a', electrons: 6 },
  Cl: { highlight: '#b4e0cb', mid: '#4e9e7e', core: '#1b4736', rim: '#84c9ad', glow: 'rgba(78, 158, 126, 0.5)', text: '#0f281e', electrons: 7 },
}

export class MoleculeEngine {
  private canvas: HTMLCanvasElement
  private context: CanvasRenderingContext2D
  private experimentId: ExperimentId
  private atoms: AtomNode[] = []
  private bonds: ActiveBond[] = []
  private totalRequiredBonds = 0
  private ringBits = [0, 0, 0]
  private frame = 0
  private lastTime = 0
  private elapsed = 0
  private width = 0
  private height = 0
  private dpr = 1
  private dragId: number | null = null
  private handTargets: EngineHand[] = []
  private handController = new HandGrabController()
  private lastPlacedCount = -1
  private complete = false
  private cameraActive = false
  private videoAspect: number | null = null
  private particles: Particle[] = []
  private waves: ShockWave[] = []
  private angleFeedback: { x: number; y: number; text: string; life: number; maxLife: number } | null = null
  private lastRejectTime = 0
  private resizeObserver: ResizeObserver
  private onProgress: (progress: EngineProgress) => void
  private onComplete: (progress: EngineProgress) => void
  private destroyed = false

  constructor(
    canvas: HTMLCanvasElement,
    experimentId: ExperimentId,
    onProgress: (progress: EngineProgress) => void,
    onComplete: (progress: EngineProgress) => void,
  ) {
    this.canvas = canvas
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Canvas 2D is unavailable')
    this.context = context
    this.experimentId = experimentId
    this.onProgress = onProgress
    this.onComplete = onComplete
    this.resizeObserver = new ResizeObserver(() => this.resize())
    this.resizeObserver.observe(canvas)
    this.attachPointerEvents()
    this.resize()
    this.canvas.dataset.engine = 'ready'
    this.lastTime = performance.now()
    this.frame = requestAnimationFrame((now) => this.draw(now))
  }

  private resize() {
    const rect = this.canvas.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const prevWidth = this.width
    const prevHeight = this.height
    this.width = rect.width
    this.height = rect.height
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    this.canvas.width = Math.round(this.width * this.dpr)
    this.canvas.height = Math.round(this.height * this.dpr)
    this.context.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    if (this.experimentId === 'binary') return
    if (!this.atoms.length) {
      this.loadAtoms(this.experimentId)
    } else if (prevWidth && prevHeight) {
      const sx = this.width / prevWidth
      const sy = this.height / prevHeight
      for (const atom of this.atoms) {
        atom.x *= sx
        atom.y *= sy
      }
      const rest = this.baseBondLength()
      for (const bond of this.bonds) {
        bond.restLength = rest
      }
    }
  }

  private baseBondLength() {
    const unit = Math.min(this.width, this.height)
    return Math.max(82, Math.min(unit * 0.24, 150))
  }

  private atomRadius(atom: AtomNode) {
    const unit = Math.min(this.width, this.height)
    const sizeFactor = atom.symbol === 'H' ? 0.056 : atom.symbol === 'S' || atom.symbol === 'Cl' ? 0.072 : 0.066
    return Math.max(24, Math.min(unit * sizeFactor, 46))
  }

  private loadAtoms(moleculeId: Exclude<ExperimentId, 'binary'>) {
    const structure = moleculeStructure(moleculeId)
    this.bonds = []
    this.totalRequiredBonds = structure.bonds.length
    const unit = Math.min(this.width, this.height)
    const centerX = this.width * 0.5
    const centerY = this.height * 0.5
    const spread = Math.max(96, Math.min(unit * 0.34, 240))

    // Scatter atoms freely around the workspace (NO anchor fixed in center, NO target cheat slots!)
    const shuffled = structure.atoms.map((_, i) => i)
    for (let i = shuffled.length - 1; i > 0; i -= 1) {
      const j = (i * 7 + 3) % (i + 1)
      ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }

    // Build per-atom element bond requirements from the real chemical graph
    const reqs: Array<Map<AtomSymbol, { count: number; order: MoleculeBond['order'] }>> = structure.atoms.map(() => new Map())
    for (const bond of structure.bonds) {
      const symA = structure.atoms[bond.from].element
      const symB = structure.atoms[bond.to].element
      const entryA = reqs[bond.from].get(symB) ?? { count: 0, order: bond.order }
      entryA.count += 1
      reqs[bond.from].set(symB, entryA)
      const entryB = reqs[bond.to].get(symA) ?? { count: 0, order: bond.order }
      entryB.count += 1
      reqs[bond.to].set(symA, entryB)
    }

    this.atoms = structure.atoms.map((site, id) => {
      const slot = shuffled.indexOf(id)
      const angle = (slot / structure.atoms.length) * TAU + 0.35
      const radial = structure.atoms.length === 2
        ? spread * 0.72
        : spread * (0.72 + (slot % 2) * 0.28)
      const x = centerX + Math.cos(angle) * radial
      const y = centerY + Math.sin(angle) * radial
      return {
        id,
        symbol: site.element,
        x: Math.max(60, Math.min(this.width - 60, x)),
        y: Math.max(82, Math.min(this.height - 68, y)),
        vx: 0,
        vy: 0,
        held: false,
        heldBy: null,
        grabOffsetX: 0,
        grabOffsetY: 0,
        pulse: 0,
        phase: id * 1.7 + Math.random() * 0.6,
        valence: Array.from(reqs[id].values()).reduce((sum, entry) => sum + entry.count, 0),
        requirements: reqs[id],
      }
    })
  }

  reset() {
    this.complete = false
    this.dragId = null
    this.handController.clear()
    this.ringBits = [0, 0, 0]
    this.lastPlacedCount = -1
    this.atoms = []
    this.bonds = []
    this.particles = []
    this.waves = []
    if (this.experimentId !== 'binary') this.loadAtoms(this.experimentId)
    this.publishProgress()
  }

  setCameraActive(active: boolean) {
    this.cameraActive = active
  }

  setVideoAspect(aspect: number | null) {
    this.videoAspect = aspect && Number.isFinite(aspect) && aspect > 0 ? aspect : null
  }

  setHands(hands: EngineHand[]) {
    this.handTargets = hands
  }

  private mapHandPoint(nx: number, ny: number) {
    if (!this.cameraActive || !this.videoAspect || !this.width || !this.height) {
      return { x: nx * this.width, y: ny * this.height }
    }
    const canvasAspect = this.width / this.height
    if (this.videoAspect > canvasAspect) {
      const renderedWidth = this.height * this.videoAspect
      const offsetX = (renderedWidth - this.width) * 0.5
      return { x: nx * renderedWidth - offsetX, y: ny * this.height }
    }
    const renderedHeight = this.width / this.videoAspect
    const offsetY = (renderedHeight - this.height) * 0.5
    return { x: nx * this.width, y: ny * renderedHeight - offsetY }
  }

  private attachPointerEvents() {
    this.canvas.addEventListener('pointerdown', this.pointerDown)
    this.canvas.addEventListener('pointermove', this.pointerMove)
    this.canvas.addEventListener('pointerup', this.pointerUp)
    this.canvas.addEventListener('pointercancel', this.pointerUp)
  }

  private removePointerEvents() {
    this.canvas.removeEventListener('pointerdown', this.pointerDown)
    this.canvas.removeEventListener('pointermove', this.pointerMove)
    this.canvas.removeEventListener('pointerup', this.pointerUp)
    this.canvas.removeEventListener('pointercancel', this.pointerUp)
  }

  private pointFromEvent(event: PointerEvent) {
    const rect = this.canvas.getBoundingClientRect()
    return { x: event.clientX - rect.left, y: event.clientY - rect.top }
  }

  private pointerDown = (event: PointerEvent) => {
    const point = this.pointFromEvent(event)
    this.canvas.setPointerCapture?.(event.pointerId)
    if (this.experimentId === 'binary') {
      this.updateBinary(point.x, point.y)
      return
    }
    const atom = this.findAtomAt(point.x, point.y)
    if (atom) {
      this.dragId = atom.id
      atom.held = true
      atom.heldBy = 'mouse'
      atom.grabOffsetX = atom.x - point.x
      atom.grabOffsetY = atom.y - point.y
      atom.vx = 0
      atom.vy = 0
      this.publishProgress()
    }
  }

  private pointerMove = (event: PointerEvent) => {
    const point = this.pointFromEvent(event)
    if (this.experimentId === 'binary') {
      if (event.buttons) this.updateBinary(point.x, point.y)
      return
    }
    if (this.dragId !== null) {
      const atom = this.atoms.find((item) => item.id === this.dragId)
      if (atom) {
        const nextX = Math.max(36, Math.min(this.width - 36, point.x + atom.grabOffsetX))
        const nextY = Math.max(66, Math.min(this.height - 36, point.y + atom.grabOffsetY))
        atom.vx = (nextX - atom.x) * 0.45
        atom.vy = (nextY - atom.y) * 0.45
        atom.x = nextX
        atom.y = nextY
      }
    }
  }

  private pointerUp = () => {
    if (this.dragId !== null) {
      const atom = this.atoms.find((item) => item.id === this.dragId)
      if (atom) {
        atom.held = false
        atom.heldBy = null
      }
    }
    this.dragId = null
    this.publishProgress()
  }

  private findAtomAt(x: number, y: number) {
    let best: AtomNode | null = null
    let bestDist = Infinity
    for (const atom of [...this.atoms].reverse()) {
      if (atom.held) continue
      const hitRadius = Math.max(this.atomRadius(atom) * 1.45, 42)
      const d = Math.hypot(atom.x - x, atom.y - y)
      if (d < hitRadius && d < bestDist) {
        bestDist = d
        best = atom
      }
    }
    return best
  }

  private currentBondCountWith(atomId: number, symbol: AtomSymbol): number {
    let count = 0
    for (const bond of this.bonds) {
      if (bond.a === atomId && this.atoms[bond.b]?.symbol === symbol) count += 1
      else if (bond.b === atomId && this.atoms[bond.a]?.symbol === symbol) count += 1
    }
    return count
  }

  private areBonded(idA: number, idB: number): boolean {
    return this.bonds.some((bond) => (bond.a === idA && bond.b === idB) || (bond.a === idB && bond.b === idA))
  }

  private canAtomsBond(a: AtomNode, b: AtomNode): MoleculeBond['order'] | null {
    if (a.id === b.id || this.areBonded(a.id, b.id)) return null
    const reqA = a.requirements.get(b.symbol)
    const reqB = b.requirements.get(a.symbol)
    if (!reqA || !reqB) return null
    if (this.currentBondCountWith(a.id, b.symbol) >= reqA.count) return null
    if (this.currentBondCountWith(b.id, a.symbol) >= reqB.count) return null
    return reqA.order
  }

  private angleBetween(vertex: AtomNode, p1: AtomNode, p2: AtomNode): number {
    const v1x = p1.x - vertex.x
    const v1y = p1.y - vertex.y
    const v2x = p2.x - vertex.x
    const v2y = p2.y - vertex.y
    const len1 = Math.hypot(v1x, v1y)
    const len2 = Math.hypot(v2x, v2y)
    if (len1 < 1 || len2 < 1) return 0
    const cos = Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / (len1 * len2)))
    return (Math.acos(cos) * 180) / Math.PI
  }

  private getNeighborAtoms(atomId: number): AtomNode[] {
    const result: AtomNode[] = []
    for (const bond of this.bonds) {
      if (bond.a === atomId && this.atoms[bond.b]) result.push(this.atoms[bond.b])
      else if (bond.b === atomId && this.atoms[bond.a]) result.push(this.atoms[bond.a])
    }
    return result
  }

  /**
   * Validates whether forming a bond between `a` and `b` satisfies the target
   * molecule's real bond angle (within a human-friendly margin of error).
   * Returns measurement info for the live protractor HUD.
   */
  private evaluateBondAngle(a: AtomNode, b: AtomNode): {
    ok: boolean
    vertex: AtomNode | null
    ref: AtomNode | null
    moving: AtomNode | null
    angle: number | null
    minAngle: number | null
  } {
    const detail = chemistryDetails[this.experimentId]
    if (!detail || !detail.angleTargets.length) {
      return { ok: true, vertex: null, ref: null, moving: null, angle: null, minAngle: null }
    }

    const neighborsA = this.getNeighborAtoms(a.id)
    const neighborsB = this.getNeighborAtoms(b.id)

    // Determine which endpoint already has bonds (the vertex where the angle is formed)
    const checks: Array<{ vertex: AtomNode; moving: AtomNode; neighbors: AtomNode[] }> = []
    if (neighborsA.length > 0) checks.push({ vertex: a, moving: b, neighbors: neighborsA })
    if (neighborsB.length > 0) checks.push({ vertex: b, moving: a, neighbors: neighborsB })

    if (!checks.length) {
      // First bond in the molecule — any orientation works!
      return { ok: true, vertex: null, ref: null, moving: null, angle: null, minAngle: null }
    }

    let primaryVertex: AtomNode | null = null
    let primaryRef: AtomNode | null = null
    let primaryMoving: AtomNode | null = null
    let primaryAngle: number | null = null
    let minAngleOverall: number | null = null
    let allValid = true

    for (const check of checks) {
      let closestDiff = Infinity
      let bestRef = check.neighbors[0]
      let bestAngle = 0
      for (const n of check.neighbors) {
        const deg = this.angleBetween(check.vertex, n, check.moving)
        if (minAngleOverall === null || deg < minAngleOverall) minAngleOverall = deg
        // Prevent overlapping directly on top of an existing bond (< 42 deg)
        if (deg < 42) {
          allValid = false
        }
        // Check closeness against ANY valid target angle (supports e.g. CH4 cross 90°/180°)
        const matchOk = detail.angleTargets.some((target) => Math.abs(deg - target) <= detail.angleMargin)
        if (!matchOk) {
          allValid = false
        }
        const diff = Math.min(...detail.angleTargets.map((target) => Math.abs(deg - target)))
        if (diff < closestDiff) {
          closestDiff = diff
          bestRef = n
          bestAngle = deg
        }
      }
      if (!primaryVertex) {
        primaryVertex = check.vertex
        primaryRef = bestRef
        primaryMoving = check.moving
        primaryAngle = bestAngle
      }
    }

    return {
      ok: allValid,
      vertex: primaryVertex,
      ref: primaryRef,
      moving: primaryMoving,
      angle: primaryAngle,
      minAngle: minAngleOverall,
    }
  }

  private formBond(a: AtomNode, b: AtomNode, order: MoleculeBond['order']) {
    const restLength = this.baseBondLength()
    this.bonds.push({
      a: a.id,
      b: b.id,
      order,
      restLength,
      flash: 1,
      age: 0,
    })
    a.pulse = 1
    b.pulse = 1
    const mx = (a.x + b.x) * 0.5
    const my = (a.y + b.y) * 0.5
    this.waves.push({
      x: mx,
      y: my,
      radius: 10,
      maxRadius: restLength * 0.95,
      life: 0.55,
      maxLife: 0.55,
      color: '#52b788',
    })
    for (let i = 0; i < 14; i += 1) {
      const angle = (i / 14) * TAU + (Math.random() - 0.5) * 0.25
      const speed = 60 + Math.random() * 120
      this.particles.push({
        x: mx,
        y: my,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
        radius: 2 + Math.random() * 2.5,
        color: i % 2 === 0 ? '#5cb4d1' : '#d8a55d',
      })
    }
    this.checkCompletion()
    this.publishProgress()
  }

  private checkCompletion() {
    if (this.complete || this.experimentId === 'binary') return
    if (this.bonds.length !== this.totalRequiredBonds || !this.atoms.length) return
    // Ensure single connected molecule component
    const visited = new Set<number>([this.atoms[0].id])
    const queue = [this.atoms[0].id]
    while (queue.length) {
      const current = queue.shift()!
      for (const bond of this.bonds) {
        const next = bond.a === current ? bond.b : bond.b === current ? bond.a : -1
        if (next !== -1 && !visited.has(next)) {
          visited.add(next)
          queue.push(next)
        }
      }
    }
    if (visited.size === this.atoms.length) {
      this.complete = true
      const progress = this.progress()
      this.onComplete(progress)
      this.onProgress(progress)
    }
  }

  private updateHand() {
    if (this.experimentId === 'binary') {
      if (this.complete) return
      for (const hand of this.handTargets) {
        if (hand.pinch < 0.08) {
          const mapped = this.mapHandPoint(hand.x, hand.y)
          this.updateBinary(mapped.x, mapped.y)
        }
      }
      return
    }

    const mappedHands = this.handTargets.map((hand) => {
      const p = this.mapHandPoint(hand.x, hand.y)
      return {
        id: hand.id,
        x: this.width ? p.x / this.width : hand.x,
        y: this.height ? p.y / this.height : hand.y,
        pinch: hand.pinch,
      }
    })

    this.handController.update(mappedHands, {
      findAtomAt: (x, y) => this.findAtomAt(x * this.width, y * this.height)?.id ?? null,
      moveAtom: (id, x, y) => {
        const atom = this.atoms.find((item) => item.id === id)
        if (atom) {
          const targetX = Math.max(36, Math.min(this.width - 36, x * this.width))
          const targetY = Math.max(66, Math.min(this.height - 36, y * this.height))
          // Smooth responsive follow — keeps atom freely wherever the hand moves
          atom.vx = (targetX - atom.x) * 0.45
          atom.vy = (targetY - atom.y) * 0.45
          atom.x += (targetX - atom.x) * 0.58
          atom.y += (targetY - atom.y) * 0.58
        }
      },
      grabAtom: (id) => {
        const atom = this.atoms.find((item) => item.id === id)
        if (atom) {
          atom.held = true
          atom.heldBy = 'hand'
          this.publishProgress()
        }
      },
      releaseAtom: (id) => {
        const atom = this.atoms.find((item) => item.id === id)
        if (atom) {
          atom.held = false
          atom.heldBy = null
          this.publishProgress()
        }
      },
    })
  }

  private stepPhysics(dt: number) {
    if (this.experimentId === 'binary') return

    // 1. Check proximity bonding between compatible free atoms WITH real bond-angle validation
    const bondCaptureDist = this.baseBondLength() * 0.96
    const nowMs = performance.now()
    for (let i = 0; i < this.atoms.length; i += 1) {
      for (let j = i + 1; j < this.atoms.length; j += 1) {
        const a = this.atoms[i]
        const b = this.atoms[j]
        const order = this.canAtomsBond(a, b)
        if (!order) continue
        const dist = Math.hypot(b.x - a.x, b.y - a.y)
        if (dist <= bondCaptureDist) {
          const check = this.evaluateBondAngle(a, b)
          if (check.ok) {
            this.formBond(a, b, order)
          } else if (dist <= bondCaptureDist * 0.86) {
            // Wrong angle: gently repel slightly and show live angle rejection pulse
            const nx = (b.x - a.x) / (dist || 1)
            const ny = (b.y - a.y) / (dist || 1)
            if (!a.held) { a.vx -= nx * 130 * dt * 8; a.vy -= ny * 130 * dt * 8 }
            if (!b.held) { b.vx += nx * 130 * dt * 8; b.vy += ny * 130 * dt * 8 }
            if (nowMs - this.lastRejectTime > 650 && check.angle !== null) {
              this.lastRejectTime = nowMs
              this.angleFeedback = {
                x: (a.x + b.x) * 0.5,
                y: (a.y + b.y) * 0.5 - 24,
                text: `${Math.round(check.angle)}° — adjust angle`,
                life: 0.95,
                maxLife: 0.95,
              }
            }
          }
        }
      }
    }

    // 2. Two-handed bond breaking: pull two held bonded atoms far apart to break the bond!
    for (let i = this.bonds.length - 1; i >= 0; i -= 1) {
      const bond = this.bonds[i]
      const a = this.atoms[bond.a]
      const b = this.atoms[bond.b]
      const dist = Math.hypot(b.x - a.x, b.y - a.y)
      if (a.held && b.held && dist > bond.restLength * 2.25) {
        this.bonds.splice(i, 1)
        this.complete = false
        this.publishProgress()
      }
    }

    // 3. Elastic spring constraints along active chemical bonds (connected atoms move together!)
    for (const bond of this.bonds) {
      bond.age += dt
      bond.flash = Math.max(0, bond.flash - dt * 1.45)
      const a = this.atoms[bond.a]
      const b = this.atoms[bond.b]
      const dx = b.x - a.x
      const dy = b.y - a.y
      const dist = Math.hypot(dx, dy) || 0.001
      const diff = dist - bond.restLength
      const stiffness = 12
      const fx = (dx / dist) * diff * stiffness * dt
      const fy = (dy / dist) * diff * stiffness * dt
      if (!a.held && !b.held) {
        a.vx += fx * 18
        a.vy += fy * 18
        b.vx -= fx * 18
        b.vy -= fy * 18
      } else if (a.held && !b.held) {
        b.vx -= fx * 34
        b.vy -= fy * 34
      } else if (!a.held && b.held) {
        a.vx += fx * 34
        a.vy += fy * 34
      }
    }

    // 4. Gentle mutual repulsion so atoms never awkwardly stack on top of each other
    for (let i = 0; i < this.atoms.length; i += 1) {
      for (let j = i + 1; j < this.atoms.length; j += 1) {
        const a = this.atoms[i]
        const b = this.atoms[j]
        const dx = b.x - a.x
        const dy = b.y - a.y
        const dist = Math.hypot(dx, dy) || 0.001
        const minDist = this.areBonded(a.id, b.id)
          ? this.baseBondLength() * 0.72
          : (this.atomRadius(a) + this.atomRadius(b)) * 1.42
        if (dist < minDist) {
          const push = (minDist - dist) * 6.5 * dt
          const nx = dx / dist
          const ny = dy / dist
          if (!a.held) { a.vx -= nx * push * 28; a.vy -= ny * push * 28 }
          if (!b.held) { b.vx += nx * push * 28; b.vy += ny * push * 28 }
        }
      }
    }

    // 5. Integrate velocities, damping, gentle ambient breathing, and viewport bounds
    const padX = 48
    const padTop = 82
    const padBottom = 56
    for (const atom of this.atoms) {
      atom.pulse = Math.max(0, atom.pulse - dt * 1.8)
      if (!atom.held) {
        // Subtle organic thermal float
        atom.vx += Math.cos(this.elapsed * 0.7 + atom.phase) * 7 * dt
        atom.vy += Math.sin(this.elapsed * 0.9 + atom.phase * 1.3) * 7 * dt
        atom.vx *= Math.pow(0.08, dt)
        atom.vy *= Math.pow(0.08, dt)
        atom.x += atom.vx * dt
        atom.y += atom.vy * dt
      }
      if (atom.x < padX) { atom.x = padX; atom.vx = Math.abs(atom.vx) * 0.4 }
      if (atom.x > this.width - padX) { atom.x = this.width - padX; atom.vx = -Math.abs(atom.vx) * 0.4 }
      if (atom.y < padTop) { atom.y = padTop; atom.vy = Math.abs(atom.vy) * 0.4 }
      if (atom.y > this.height - padBottom) { atom.y = this.height - padBottom; atom.vy = -Math.abs(atom.vy) * 0.4 }
    }

    // 6. Step particles & shockwaves
    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const p = this.particles[i]
      p.life -= dt
      if (p.life <= 0) { this.particles.splice(i, 1); continue }
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.vx *= 0.93
      p.vy *= 0.93
    }
    for (let i = this.waves.length - 1; i >= 0; i -= 1) {
      const w = this.waves[i]
      w.life -= dt
      if (w.life <= 0) { this.waves.splice(i, 1); continue }
      const t = 1 - w.life / w.maxLife
      w.radius = w.maxRadius * (0.2 + 0.8 * t)
    }
    if (this.angleFeedback) {
      this.angleFeedback.life -= dt
      this.angleFeedback.y -= 18 * dt
      if (this.angleFeedback.life <= 0) this.angleFeedback = null
    }
  }

  private updateBinary(x: number, y: number) {
    const rowWidth = Math.min(this.width * 0.52, 520)
    const rowX = (this.width - rowWidth) / 2
    for (let i = 0; i < 3; i++) {
      const py = this.height * (0.31 + i * 0.19)
      if (Math.abs(y - py) < Math.max(28, this.height * 0.055) && x > rowX && x < rowX + rowWidth) {
        this.ringBits[i] = x > rowX + rowWidth * 0.5 ? 1 : 0
      }
    }
    this.publishProgress()
    if (!this.complete && this.ringBits.join('') === '101') {
      this.complete = true
      this.onComplete(this.progress())
    }
  }

  private progress(): EngineProgress {
    const placed = this.experimentId === 'binary'
      ? (this.ringBits.join('') === '101' ? 3 : this.ringBits.filter(Boolean).length)
      : this.bonds.length
    const total = this.experimentId === 'binary' ? 3 : this.totalRequiredBonds
    return {
      grabbed: this.dragId !== null || this.handController.grabbedAtomIds.size > 0,
      placed,
      total,
      binary: this.ringBits.join(''),
    }
  }

  private publishProgress() {
    const progress = this.progress()
    this.canvas.dataset.grabbed = String(progress.grabbed)
    if (progress.placed !== this.lastPlacedCount) this.lastPlacedCount = progress.placed
    this.onProgress(progress)
  }

  /** Draws live proximity arcs AND a real-time goniometer angle arc when approaching a bonded atom */
  private drawProximityInteractions() {
    if (this.experimentId === 'binary') return
    const ctx = this.context
    const interactDist = this.baseBondLength() * 1.62
    for (let i = 0; i < this.atoms.length; i += 1) {
      for (let j = i + 1; j < this.atoms.length; j += 1) {
        const a = this.atoms[i]
        const b = this.atoms[j]
        if (!this.canAtomsBond(a, b)) continue
        const dist = Math.hypot(b.x - a.x, b.y - a.y)
        if (dist > interactDist) continue
        const strength = 1 - dist / interactDist
        const angleCheck = this.evaluateBondAngle(a, b)
        const arcColor = angleCheck.ok
          ? `rgba(82, 183, 136, ${0.26 + strength * 0.55})`
          : `rgba(216, 128, 93, ${0.24 + strength * 0.5})`

        ctx.save()
        ctx.strokeStyle = arcColor
        ctx.lineWidth = 1.6 + strength * 2
        ctx.setLineDash([4, 6])
        ctx.lineDashOffset = -this.elapsed * 26
        ctx.beginPath()
        ctx.moveTo(a.x, a.y)
        ctx.lineTo(b.x, b.y)
        ctx.stroke()
        ctx.setLineDash([])

        // Real-time protractor arc measuring YOUR angle (never shows a cheat slot!)
        if (angleCheck.vertex && angleCheck.ref && angleCheck.moving && angleCheck.angle !== null) {
          const v = angleCheck.vertex
          const angRef = Math.atan2(angleCheck.ref.y - v.y, angleCheck.ref.x - v.x)
          const angMov = Math.atan2(angleCheck.moving.y - v.y, angleCheck.moving.x - v.x)
          let delta = angMov - angRef
          while (delta > Math.PI) delta -= TAU
          while (delta < -Math.PI) delta += TAU
          const arcR = Math.max(46, this.atomRadius(v) * 1.45)

          ctx.strokeStyle = angleCheck.ok ? '#52b788' : '#d8805d'
          ctx.lineWidth = 2.4
          ctx.beginPath()
          ctx.arc(v.x, v.y, arcR, angRef, angRef + delta, delta < 0)
          ctx.stroke()

          // Degree badge near the arc midpoint
          const midAng = angRef + delta * 0.5
          const lx = v.x + Math.cos(midAng) * (arcR + 22)
          const ly = v.y + Math.sin(midAng) * (arcR + 22)
          const label = `${Math.round(angleCheck.angle)}°${angleCheck.ok ? ' ✓' : ''}`
          ctx.font = '700 12px "Segoe UI", system-ui, sans-serif'
          const tw = ctx.measureText(label).width + 12
          ctx.fillStyle = 'rgba(7, 14, 22, 0.88)'
          ctx.strokeStyle = angleCheck.ok ? 'rgba(82, 183, 136, 0.7)' : 'rgba(216, 128, 93, 0.7)'
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.roundRect(lx - tw / 2, ly - 11, tw, 22, 11)
          ctx.fill()
          ctx.stroke()
          ctx.fillStyle = angleCheck.ok ? '#8ee0b7' : '#f2ad93'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText(label, lx, ly)
        }
        ctx.restore()
      }
    }
  }

  /** Draws modern luminous gradient bond tubes with pulsing shared electron pairs */
  private drawBond(bond: ActiveBond) {
    const a = this.atoms[bond.a]
    const b = this.atoms[bond.b]
    if (!a || !b) return
    const ctx = this.context
    const dx = b.x - a.x
    const dy = b.y - a.y
    const length = Math.hypot(dx, dy)
    if (!length) return
    const count = bond.order === 1 ? 1 : bond.order === 3 ? 3 : 2
    const spacing = Math.min(a.symbol === 'H' || b.symbol === 'H' ? 8 : 11, 12)
    const palA = elementPalette[a.symbol]
    const palB = elementPalette[b.symbol]

    ctx.save()
    const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y)
    grad.addColorStop(0, palA.rim)
    grad.addColorStop(0.5, bond.flash > 0 ? '#d8a55d' : '#a8c6d6')
    grad.addColorStop(1, palB.rim)

    ctx.strokeStyle = grad
    ctx.lineCap = 'round'
    ctx.lineWidth = 4.5 + bond.flash * 4
    if (bond.flash > 0.05) {
      ctx.shadowColor = '#52b788'
      ctx.shadowBlur = 18 * bond.flash
    }

    for (let idx = 0; idx < count; idx += 1) {
      const offset = (idx - (count - 1) / 2) * spacing
      const ox = (-dy / length) * offset
      const oy = (dx / length) * offset
      ctx.beginPath()
      ctx.moveTo(a.x + ox, a.y + oy)
      ctx.lineTo(b.x + ox, b.y + oy)
      ctx.stroke()

      // Animated shared electron pair oscillating cleanly along each bond strand
      const t1 = 0.5 + 0.22 * Math.sin(this.elapsed * 2.6 + idx * 1.9 + bond.a)
      const ex = a.x + ox + dx * t1
      const ey = a.y + oy + dy * t1
      ctx.fillStyle = bond.flash > 0 ? '#f6d8a6' : '#e6f2f7'
      ctx.beginPath()
      ctx.arc(ex, ey, 2.3, 0, TAU)
      ctx.fill()
    }
    ctx.restore()
  }

  /** Renders modern animated atoms with tilted 3D orbital rings & orbiting electrons */
  private drawAtom(atom: AtomNode) {
    const ctx = this.context
    const pal = elementPalette[atom.symbol]
    const radius = this.atomRadius(atom) * (1 + (atom.held ? 0.09 : 0) + atom.pulse * 0.14)
    const orbitalCount = atom.symbol === 'H' ? 1 : 2

    ctx.save()
    ctx.translate(atom.x, atom.y)

    // Back half of tilted orbital rings
    for (let o = 0; o < orbitalCount; o += 1) {
      const rx = radius * (1.42 + o * 0.18)
      const ry = radius * (0.56 + o * 0.08)
      const tilt = (o === 0 ? -0.45 : 0.62) + Math.sin(this.elapsed * 0.5 + atom.phase + o) * 0.08
      const speed = (o === 0 ? 1.55 : -1.15) * (atom.held ? 1.7 : 1)
      const angle = this.elapsed * speed + atom.phase + o * Math.PI * 0.65

      ctx.save()
      ctx.rotate(tilt)
      ctx.strokeStyle = atom.held
        ? 'rgba(216, 165, 93, 0.52)'
        : 'rgba(130, 174, 198, 0.34)'
      ctx.lineWidth = atom.held ? 1.6 : 1.15
      ctx.beginPath()
      ctx.ellipse(0, 0, rx, ry, 0, 0, TAU)
      ctx.stroke()

      // Orbiting electron behind sphere (sin < 0)
      const ex = Math.cos(angle) * rx
      const ey = Math.sin(angle) * ry
      if (ey < 0) {
        ctx.fillStyle = atom.held ? '#d8a55d' : '#9ad2e6'
        ctx.beginPath()
        ctx.arc(ex, ey, 2.8, 0, TAU)
        ctx.fill()
      }
      ctx.restore()
    }

    // Soft energy halo
    const halo = ctx.createRadialGradient(0, 0, radius * 0.6, 0, 0, radius * 1.55)
    halo.addColorStop(0, atom.held ? 'rgba(216, 165, 93, 0.36)' : pal.glow)
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.fillStyle = halo
    ctx.beginPath()
    ctx.arc(0, 0, radius * 1.55, 0, TAU)
    ctx.fill()

    // Core glassmorphic 3D atom sphere
    const grad = ctx.createRadialGradient(
      -radius * 0.34,
      -radius * 0.36,
      radius * 0.08,
      0,
      0,
      radius,
    )
    grad.addColorStop(0, pal.highlight)
    grad.addColorStop(0.45, pal.mid)
    grad.addColorStop(1, pal.core)
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.arc(0, 0, radius, 0, TAU)
    ctx.fill()

    // Crisp specular glass rim
    ctx.strokeStyle = atom.held ? '#e4ba78' : 'rgba(220, 236, 246, 0.38)'
    ctx.lineWidth = atom.held ? 2.2 : 1.3
    ctx.stroke()

    // Curved specular gloss arc on top-left
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)'
    ctx.lineWidth = Math.max(1.5, radius * 0.065)
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.arc(0, 0, radius * 0.72, Math.PI * 1.12, Math.PI * 1.48)
    ctx.stroke()

    // Element symbol
    ctx.fillStyle = pal.text
    ctx.font = `700 ${radius * 0.78}px "Segoe UI", system-ui, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(atom.symbol, 0, 1)

    // Front half of orbiting electrons (drawn over the sphere for true 3D depth)
    for (let o = 0; o < orbitalCount; o += 1) {
      const rx = radius * (1.42 + o * 0.18)
      const ry = radius * (0.56 + o * 0.08)
      const tilt = (o === 0 ? -0.45 : 0.62) + Math.sin(this.elapsed * 0.5 + atom.phase + o) * 0.08
      const speed = (o === 0 ? 1.55 : -1.15) * (atom.held ? 1.7 : 1)
      const angle = this.elapsed * speed + atom.phase + o * Math.PI * 0.65
      ctx.save()
      ctx.rotate(tilt)
      const ex = Math.cos(angle) * rx
      const ey = Math.sin(angle) * ry
      if (ey >= 0) {
        ctx.shadowColor = atom.held ? '#d8a55d' : '#5cb4d1'
        ctx.shadowBlur = 10
        ctx.fillStyle = atom.held ? '#f3d4a2' : '#d6eff7'
        ctx.beginPath()
        ctx.arc(ex, ey, 3.2, 0, TAU)
        ctx.fill()
      }
      ctx.restore()
    }

    ctx.restore()
  }

  private drawEffects() {
    const ctx = this.context
    for (const w of this.waves) {
      const alpha = Math.max(0, w.life / w.maxLife)
      ctx.save()
      ctx.globalAlpha = alpha * 0.8
      ctx.strokeStyle = w.color
      ctx.lineWidth = 2.5 * alpha + 1
      ctx.beginPath()
      ctx.arc(w.x, w.y, w.radius, 0, TAU)
      ctx.stroke()
      ctx.restore()
    }
    for (const p of this.particles) {
      const alpha = Math.max(0, p.life / p.maxLife)
      ctx.save()
      ctx.globalAlpha = alpha
      ctx.fillStyle = p.color
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.radius * (0.4 + 0.6 * alpha), 0, TAU)
      ctx.fill()
      ctx.restore()
    }
    if (this.angleFeedback) {
      const alpha = Math.max(0, this.angleFeedback.life / this.angleFeedback.maxLife)
      ctx.save()
      ctx.globalAlpha = alpha
      ctx.font = '700 12px "Segoe UI", system-ui, sans-serif'
      const text = this.angleFeedback.text
      const w = ctx.measureText(text).width + 18
      ctx.fillStyle = 'rgba(18, 28, 40, 0.92)'
      ctx.strokeStyle = 'rgba(216, 128, 93, 0.8)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.roundRect(this.angleFeedback.x - w / 2, this.angleFeedback.y - 13, w, 26, 13)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = '#f2b199'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(text, this.angleFeedback.x, this.angleFeedback.y)
      ctx.restore()
    }
  }

  private drawHands() {
    const ctx = this.context
    const grabbedCount = this.handController.grabbedAtomIds.size
    for (const hand of this.handTargets) {
      if (hand.landmarks && hand.landmarks.length >= 21) {
        const pts = hand.landmarks.map((lm) => this.mapHandPoint(1 - lm.x, lm.y))
        ctx.save()
        ctx.strokeStyle = grabbedCount > 0 ? 'rgba(216, 165, 93, 0.72)' : 'rgba(92, 180, 209, 0.52)'
        ctx.lineWidth = 2
        ctx.lineCap = 'round'
        for (const [a, b] of HAND_CONNECTIONS) {
          ctx.beginPath()
          ctx.moveTo(pts[a].x, pts[a].y)
          ctx.lineTo(pts[b].x, pts[b].y)
          ctx.stroke()
        }
        for (let i = 0; i < pts.length; i += 1) {
          const isTip = i === 4 || i === 8
          ctx.fillStyle = isTip
            ? (hand.pinch < 0.075 ? '#d8a55d' : '#5cb4d1')
            : 'rgba(220, 236, 246, 0.65)'
          ctx.beginPath()
          ctx.arc(pts[i].x, pts[i].y, isTip ? 4.5 : 2.3, 0, TAU)
          ctx.fill()
        }
        ctx.restore()
      }

      const tip = this.mapHandPoint(hand.x, hand.y)
      const isPinching = hand.pinch < 0.075
      const ringRadius = isPinching ? 18 : 13
      const pinchProgress = Math.max(0, Math.min(1, 1 - (hand.pinch - 0.04) / 0.14))

      ctx.save()
      ctx.strokeStyle = isPinching ? '#d8a55d' : '#5cb4d1'
      ctx.lineWidth = 2.6
      ctx.beginPath()
      ctx.arc(tip.x, tip.y, ringRadius, 0, TAU)
      ctx.stroke()
      if (pinchProgress > 0.08 && !isPinching) {
        ctx.strokeStyle = 'rgba(216, 165, 93, 0.85)'
        ctx.lineWidth = 2.6
        ctx.beginPath()
        ctx.arc(tip.x, tip.y, ringRadius + 5, -Math.PI / 2, -Math.PI / 2 + pinchProgress * TAU)
        ctx.stroke()
      }
      ctx.fillStyle = ctx.strokeStyle as string
      ctx.beginPath()
      ctx.arc(tip.x, tip.y, 3.2, 0, TAU)
      ctx.fill()
      ctx.restore()
    }
  }

  private draw(now: number) {
    if (this.destroyed) return
    const dt = Math.min((now - this.lastTime) / 1000, 0.05)
    this.lastTime = now
    this.elapsed += dt

    const ctx = this.context
    ctx.clearRect(0, 0, this.width, this.height)

    if (this.cameraActive) {
      ctx.fillStyle = 'rgba(7, 13, 20, 0.28)'
      ctx.fillRect(0, 0, this.width, this.height)
      ctx.strokeStyle = 'rgba(92, 180, 209, 0.09)'
    } else {
      ctx.fillStyle = '#070d14'
      ctx.fillRect(0, 0, this.width, this.height)
      ctx.strokeStyle = 'rgba(130, 162, 188, 0.08)'
    }

    ctx.lineWidth = 1
    for (let x = 24; x < this.width; x += 48) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, this.height); ctx.stroke()
    }
    for (let y = 24; y < this.height; y += 48) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(this.width, y); ctx.stroke()
    }

    this.updateHand()
    this.stepPhysics(dt)

    if (this.experimentId === 'binary') {
      this.drawBinary()
    } else {
      this.drawProximityInteractions()
      for (const bond of this.bonds) {
        this.drawBond(bond)
      }
      for (const atom of [...this.atoms].sort((a, b) => Number(a.held) - Number(b.held))) {
        this.drawAtom(atom)
      }
      this.drawEffects()
    }

    this.drawHands()
    this.frame = requestAnimationFrame((next) => this.draw(next))
  }

  private drawBinary() {
    const ctx = this.context
    const rowWidth = Math.min(this.width * 0.52, 520)
    const rowX = (this.width - rowWidth) / 2
    for (let i = 0; i < 3; i++) {
      const y = this.height * (0.31 + i * 0.19)
      ctx.strokeStyle = '#5c7891'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(rowX, y)
      ctx.lineTo(rowX + rowWidth, y)
      ctx.stroke()
      for (const fraction of [0.24, 0.76]) {
        ctx.fillStyle = '#132536'
        ctx.beginPath()
        ctx.arc(rowX + rowWidth * fraction, y, 10, 0, TAU)
        ctx.fill()
      }
      const x = rowX + rowWidth * (this.ringBits[i] ? 0.76 : 0.24)
      ctx.fillStyle = this.ringBits[i] ? '#d8a55d' : '#5cb4d1'
      ctx.beginPath()
      ctx.arc(x, y, 22, 0, TAU)
      ctx.fill()
      ctx.fillStyle = '#070d14'
      ctx.font = '700 16px "Segoe UI", sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(String(this.ringBits[i]), x, y)
      ctx.fillStyle = '#8fa3b8'
      ctx.font = '700 12px "Segoe UI", sans-serif'
      ctx.fillText(i === 0 ? '2²' : i === 1 ? '2¹' : '2⁰', rowX + rowWidth + 32, y)
    }
  }

  destroy() {
    this.destroyed = true
    this.handController.clear()
    cancelAnimationFrame(this.frame)
    this.resizeObserver.disconnect()
    this.removePointerEvents()
  }
}
