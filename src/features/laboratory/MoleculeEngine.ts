export type ExperimentId = 'water' | 'carbon-dioxide' | 'methane' | 'binary'

export interface EngineHand {
  x: number
  y: number
  pinch: number
  visible: boolean
}

export interface EngineProgress {
  grabbed: boolean
  placed: number
  total: number
  binary: string
}

type AtomSymbol = 'H' | 'O' | 'C' | 'N'

interface Atom {
  id: number
  symbol: AtomSymbol
  x: number
  y: number
  homeX: number
  homeY: number
  targetAngle?: number
  targetRadius?: number
  placed: boolean
  held: boolean
  grabOffsetX: number
  grabOffsetY: number
}

const TAU = Math.PI * 2

export class MoleculeEngine {
  private canvas: HTMLCanvasElement
  private context: CanvasRenderingContext2D
  private experimentId: ExperimentId
  private atoms: Atom[] = []
  private ringBits = [0, 0, 0]
  private frame = 0
  private width = 0
  private height = 0
  private dpr = 1
  private dragId: number | null = null
  private hand: EngineHand | null = null
  private pinchHeld = false
  private hoverStarted = 0
  private hoverId: number | null = null
  private lastPlacedCount = -1
  private complete = false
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
    this.frame = requestAnimationFrame(() => this.draw())
  }

  private resize() {
    const rect = this.canvas.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    this.width = rect.width
    this.height = rect.height
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    this.canvas.width = Math.round(this.width * this.dpr)
    this.canvas.height = Math.round(this.height * this.dpr)
    this.context.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    if (this.experimentId === 'binary') return
    if (!this.atoms.length) this.loadAtoms()
  }

  private loadAtoms() {
    const unit = Math.min(this.width, this.height)
    const core = this.experimentId === 'water'
      ? 'O'
      : 'C'
    const satellites: AtomSymbol[] =
      this.experimentId === 'water' ? ['H', 'H']
        : this.experimentId === 'carbon-dioxide' ? ['O', 'O']
          : ['H', 'H', 'H', 'H']
    const angles =
      this.experimentId === 'water'       ? [142, 38]
        : this.experimentId === 'carbon-dioxide' ? [180, 0]
          : [-90, 30, 150, 270]

    this.atoms = [
      {
        id: -1,
        symbol: core,
        x: this.width * .5,
        y: this.height * .48,
        homeX: this.width * .5,
        homeY: this.height * .48,
        placed: true,
        held: false,
        grabOffsetX: 0,
        grabOffsetY: 0,
      },
      ...satellites.map((symbol, index) => {
        let x: number
        let y: number
        if (satellites.length === 2) {
          x = this.width * (index === 0 ? .24 : .76)
          y = this.height * .48
        } else {
          x = this.width * (index % 2 === 0 ? .24 : .76)
          y = this.height * (index < 2 ? .32 : .68)
        }
        return {
          id: index,
          symbol,
          x,
          y,
          homeX: x,
          homeY: y,
          targetAngle: angles[index],
          targetRadius: unit * (this.experimentId === 'methane' ? .28 : .23),
          placed: false,
          held: false,
          grabOffsetX: 0,
          grabOffsetY: 0,
        }
      }),
    ]
  }

  reset() {
    this.complete = false
    this.dragId = null
    this.ringBits = [0, 0, 0]
    this.lastPlacedCount = -1
    this.atoms = []
    if (this.experimentId !== 'binary') this.loadAtoms()
    this.publishProgress()
  }

  handlePointer(x: number, y: number, action: 'down'|'move'|'up') {
    this.canvas.dataset.pointer = `${Math.round(x)},${Math.round(y)},${action}`
    if (action === 'down') {
      if (this.experimentId === 'binary') {
        this.updateBinary(x, y)
      } else {
        const atom = this.findAtomAt(x, y)
        if (atom) this.beginMouseDrag(atom, x, y)
      }
    } else if (action === 'move') {
      if (this.experimentId === 'binary') this.updateBinary(x, y)
      else if (this.dragId !== null) {
        const atom = this.atoms.find((item) => item.id === this.dragId)
        if (atom) {
          atom.x = x
          atom.y = y
        }
      }
    } else if (action === 'up' && this.dragId !== null) {
      this.releaseAtom(this.dragId)
      this.dragId = null
    }
  }

  setHand(hand: EngineHand | null) {
    this.hand = hand?.visible ? hand : null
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
    if (atom && !atom.placed) this.beginMouseDrag(atom, point.x, point.y)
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
        atom.x = point.x
        atom.y = point.y
      }
    }
  }

  private pointerUp = () => {
    if (this.dragId !== null) this.releaseAtom(this.dragId)
    this.dragId = null
  }

  private beginMouseDrag(atom: Atom, x: number, y: number) {
    this.dragId = atom.id
    atom.held = true
    atom.grabOffsetX = atom.x - x
    atom.grabOffsetY = atom.y - y
    this.canvas.dataset.grabbed = 'true'
  }

  private findAtomAt(x: number, y: number) {
    const unit = Math.min(this.width, this.height)
    return [...this.atoms].reverse().find((atom) =>
      atom.id !== -1 && !atom.placed &&
      Math.hypot(atom.x - x, atom.y - y) < unit * .095,
    ) ?? null
  }

  private updateHand() {
    if (!this.hand || this.complete) return

    if (this.experimentId === 'binary') {
      this.updateBinary(this.hand.x * this.width, this.hand.y * this.height)
      return
    }

    const x = this.hand.x * this.width
    const y = this.hand.y * this.height
    const pinching = this.hand.pinch < .075

    if (this.dragId !== null) {
      const atom = this.atoms.find((item) => item.id === this.dragId)
      if (atom) {
        atom.x = x + atom.grabOffsetX
        atom.y = y + atom.grabOffsetY
        if (!pinching) this.releaseAtom(atom.id)
      }
      this.pinchHeld = pinching
      return
    }

    if (pinching) {
      if (!this.pinchHeld) {
        const atom = this.findAtomAt(x, y)
        if (atom) {
          atom.held = true
          atom.grabOffsetX = atom.x - x
          atom.grabOffsetY = atom.y - y
          this.dragId = atom.id
          this.publishProgress()
        }
      }
      this.pinchHeld = true
      return
    }

    this.pinchHeld = false
    if (this.hoverId !== null) {
      const atom = this.findAtomAt(x, y)
      if (atom?.id === this.hoverId) {
        if (performance.now() - this.hoverStarted > 180) {
          atom.held = true
          atom.grabOffsetX = atom.x - x
          atom.grabOffsetY = atom.y - y
          this.dragId = atom.id
          this.hoverId = null
          this.publishProgress()
        }
      } else {
        this.hoverId = null
        this.hoverStarted = 0
      }
    } else {
      const atom = this.findAtomAt(x, y)
      if (atom) {
        this.hoverId = atom.id
        this.hoverStarted = performance.now()
      }
    }
  }

  private releaseAtom(id: number) {
    const atom = this.atoms.find((item) => item.id === id)
    if (!atom) return
    atom.held = false
    this.canvas.dataset.grabbed = 'false'
    const core = this.atoms.find((item) => item.id === -1)!
    if (atom.targetAngle !== undefined && atom.targetRadius !== undefined) {
      const angle = atom.targetAngle * Math.PI / 180
      const targetX = core.x + Math.cos(angle) * atom.targetRadius
      const targetY = core.y + Math.sin(angle) * atom.targetRadius
      const distance = Math.hypot(atom.x - targetX, atom.y - targetY)
      if (distance < this.atomRadius(atom) * 1.7) {
        atom.x = targetX
        atom.y = targetY
        atom.placed = true
      }
    }
    this.checkCompletion()
    this.publishProgress()
  }

  private checkCompletion() {
    if (this.complete) return
    const satellites = this.atoms.filter((atom) => atom.id !== -1)
    if (satellites.length && satellites.every((atom) => atom.placed)) {
      this.complete = true
      this.dragId = null
      const progress = this.progress()
      this.onComplete(progress)
      this.onProgress(progress)
    }
  }

  private updateBinary(x: number, y: number) {
    const rowWidth = Math.min(this.width * .52, 520)
    const rowX = (this.width - rowWidth) / 2
    for (let i = 0; i < 3; i++) {
      const py = this.height * (.31 + i * .19)
      if (Math.abs(y - py) < Math.max(28, this.height * .055) &&
          x > rowX && x < rowX + rowWidth) {
        this.ringBits[i] = x > rowX + rowWidth * .5 ? 1 : 0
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
      ? this.ringBits.join('') === '101' ? 3 : this.ringBits.filter(Boolean).length
      : this.atoms.filter((atom) => atom.placed && atom.id !== -1).length
    const total = this.experimentId === 'binary'
      ? 3
      : this.atoms.filter((atom) => atom.id !== -1).length
    return {
      grabbed: this.dragId !== null,
      placed,
      total,
      binary: this.ringBits.join(''),
    }
  }

  private publishProgress() {
    const progress = this.progress()
    if (progress.placed !== this.lastPlacedCount) this.lastPlacedCount = progress.placed
    this.onProgress(progress)
  }

  private atomRadius(atom: Atom) {
    const unit = Math.min(this.width, this.height)
    return unit * (atom.id === -1 ? .085 : .065)
  }

  private drawAtom(atom: Atom) {
    const ctx = this.context
    const radius = this.atomRadius(atom)
    const hover = this.hoverId === atom.id
    if (hover || atom.held) {
      ctx.strokeStyle = '#ffb86b'
      ctx.lineWidth = Math.max(2, radius * .09)
      ctx.beginPath()
      ctx.arc(atom.x, atom.y, radius + radius * .16, 0, TAU)
      ctx.stroke()
    }
    const gradient = ctx.createRadialGradient(
      atom.x - radius * .32,
      atom.y - radius * .38,
      radius * .05,
      atom.x,
      atom.y,
      radius,
    )
    gradient.addColorStop(0, atom.symbol === 'H' ? '#ffffff' : atom.symbol === 'O' ? '#ffc4b8' : '#d8dde8')
    gradient.addColorStop(.48, atom.symbol === 'H' ? '#dce4f2' : atom.symbol === 'O' ? '#ed5548' : '#657087')
    gradient.addColorStop(1, atom.symbol === 'H' ? '#8897bd' : atom.symbol === 'O' ? '#8a1d16' : '#242b3b')
    ctx.fillStyle = gradient
    ctx.beginPath()
    ctx.arc(atom.x, atom.y, radius, 0, TAU)
    ctx.fill()
    ctx.fillStyle = atom.symbol === 'H' ? '#19243b' : '#fff'
    ctx.font = `800 ${radius * .9}px "Segoe UI", sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(atom.symbol, atom.x, atom.y)
  }

  private draw() {
    if (this.destroyed) return
    const ctx = this.context
    ctx.clearRect(0, 0, this.width, this.height)
    ctx.fillStyle = '#080d1b'
    ctx.fillRect(0, 0, this.width, this.height)
    ctx.strokeStyle = 'rgba(105,131,176,.12)'
    ctx.lineWidth = 1
    for (let x = 20; x < this.width; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, this.height); ctx.stroke()
    }
    for (let y = 20; y < this.height; y += 40) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(this.width, y); ctx.stroke()
    }

    this.updateHand()
    if (this.experimentId === 'binary') this.drawBinary()
    else {
      const core = this.atoms.find((atom) => atom.id === -1)
      if (core) {
        for (const atom of this.atoms.filter((item) => item.id !== -1 && item.placed)) {
          ctx.strokeStyle = atom.symbol === 'H' ? '#cbd5e6' : '#b8c1d4'
          ctx.lineWidth = Math.max(5, this.atomRadius(atom) * .12)
          ctx.beginPath()
          ctx.moveTo(core.x, core.y)
          ctx.lineTo(atom.x, atom.y)
          ctx.stroke()
        }
        for (const atom of [...this.atoms].sort((a, b) => Number(a.held) - Number(b.held))) {
          this.drawAtom(atom)
        }
      }
    }

    if (this.hand) {
      const x = this.hand.x * this.width
      const y = this.hand.y * this.height
      ctx.strokeStyle = this.dragId !== null ? '#ffb86b' : '#43c6f5'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(x, y, this.dragId !== null ? 16 : 11, 0, TAU)
      ctx.stroke()
      ctx.fillStyle = ctx.strokeStyle as string
      ctx.beginPath()
      ctx.arc(x, y, 3, 0, TAU)
      ctx.fill()
    }
    this.frame = requestAnimationFrame(() => this.draw())
  }

  private drawBinary() {
    const ctx = this.context
    const rowWidth = Math.min(this.width * .52, 520)
    const rowX = (this.width - rowWidth) / 2
    for (let i = 0; i < 3; i++) {
      const y = this.height * (.31 + i * .19)
      ctx.strokeStyle = '#7f91b3'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(rowX, y)
      ctx.lineTo(rowX + rowWidth, y)
      ctx.stroke()
      for (const fraction of [.24, .76]) {
        ctx.fillStyle = '#19243b'
        ctx.beginPath()
        ctx.arc(rowX + rowWidth * fraction, y, 10, 0, TAU)
        ctx.fill()
      }
      const x = rowX + rowWidth * (this.ringBits[i] ? .76 : .24)
      ctx.fillStyle = this.ringBits[i] ? '#ffb86b' : '#43c6f5'
      ctx.beginPath()
      ctx.arc(x, y, 22, 0, TAU)
      ctx.fill()
      ctx.fillStyle = '#080d1b'
      ctx.font = '800 16px "Segoe UI", sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(String(this.ringBits[i]), x, y)
      ctx.fillStyle = '#a2aec4'
      ctx.font = '700 12px "Segoe UI", sans-serif'
      ctx.fillText(i === 0 ? '2²' : i === 1 ? '2¹' : '2⁰', rowX + rowWidth + 32, y)
    }
  }

  destroy() {
    this.destroyed = true
    cancelAnimationFrame(this.frame)
    this.resizeObserver.disconnect()
    this.removePointerEvents()
  }
}
