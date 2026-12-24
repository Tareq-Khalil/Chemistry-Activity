import { useEffect, useRef } from 'react'

/**
 * Background chemistry that answers the mouse: the pointer is a nucleus with three
 * electrons, nearby atoms drift into its orbit and bond, and a click excites them.
 */
export function MolecularCursorField() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return

    let width = 0
    let height = 0
    let frame = 0
    let pointer: { x: number; y: number } | null = null
    const nucleus = { x: 0, y: 0 }
    let waves: { x: number; y: number; r: number }[] = []
    let atoms: { x: number; y: number; vx: number; vy: number }[] = []

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      const count = Math.min(70, Math.round((width * height) / 24000))
      atoms = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
      }))
    }

    const dot = (x: number, y: number, r: number, color: string, alpha: number) => {
      context.globalAlpha = alpha
      context.fillStyle = color
      context.beginPath()
      context.arc(x, y, r, 0, Math.PI * 2)
      context.fill()
    }

    const bond = (x1: number, y1: number, x2: number, y2: number, color: string, alpha: number) => {
      context.globalAlpha = alpha
      context.strokeStyle = color
      context.beginPath()
      context.moveTo(x1, y1)
      context.lineTo(x2, y2)
      context.stroke()
    }

    const paint = (time: number) => {
      const styles = getComputedStyle(document.documentElement)
      const primary = styles.getPropertyValue('--primary').trim()
      const accent = styles.getPropertyValue('--accent').trim()
      context.clearRect(0, 0, width, height)
      context.lineWidth = 1
      if (pointer) {
        nucleus.x += (pointer.x - nucleus.x) * 0.16
        nucleus.y += (pointer.y - nucleus.y) * 0.16
      }

      waves = waves.filter((wave) => wave.r < 260)
      for (const wave of waves) {
        wave.r += 6
        context.globalAlpha = 1 - wave.r / 260
        context.strokeStyle = accent
        context.beginPath()
        context.arc(wave.x, wave.y, wave.r, 0, Math.PI * 2)
        context.stroke()
      }

      atoms.forEach((atom, index) => {
        for (const wave of waves) {
          const d = Math.hypot(atom.x - wave.x, atom.y - wave.y) || 1
          if (Math.abs(d - wave.r) < 14) {
            atom.vx += ((atom.x - wave.x) / d) * 1.4
            atom.vy += ((atom.y - wave.y) / d) * 1.4
          }
        }
        const dx = nucleus.x - atom.x
        const dy = nucleus.y - atom.y
        const distance = Math.hypot(dx, dy) || 1
        if (pointer && distance < 200) {
          // Pull inward and sideways so atoms circle instead of piling up.
          const pull = distance > 90 ? 0.012 : -0.03
          atom.vx += (dx / distance) * pull - (dy / distance) * 0.01
          atom.vy += (dy / distance) * pull + (dx / distance) * 0.01
          bond(nucleus.x, nucleus.y, atom.x, atom.y, primary, (1 - distance / 200) * 0.6)
        }
        const speed = Math.hypot(atom.vx, atom.vy)
        if (speed > 0.4) {
          atom.vx *= 0.97
          atom.vy *= 0.97
        }
        atom.x = (atom.x + atom.vx + width) % width
        atom.y = (atom.y + atom.vy + height) % height
        for (const other of atoms.slice(index + 1)) {
          const gap = Math.hypot(atom.x - other.x, atom.y - other.y)
          if (gap < 110) bond(atom.x, atom.y, other.x, other.y, primary, (1 - gap / 110) * 0.25)
        }
        dot(atom.x, atom.y, index % 7 === 0 ? 3.5 : 2, index % 7 === 0 ? accent : primary, 0.55)
      })

      if (pointer) {
        dot(nucleus.x, nucleus.y, 4, accent, 0.9)
        for (let orbit = 0; orbit < 3; orbit++) {
          const tilt = (orbit * Math.PI) / 3
          context.globalAlpha = 0.28
          context.strokeStyle = primary
          context.beginPath()
          context.ellipse(nucleus.x, nucleus.y, 34, 12, tilt, 0, Math.PI * 2)
          context.stroke()
          // Each electron leaves a short fading trail.
          for (let trail = 0; trail < 8; trail++) {
            const angle = time * 0.004 + orbit * 2.1 - trail * 0.13
            const ex = Math.cos(angle) * 34
            const ey = Math.sin(angle) * 12
            dot(
              nucleus.x + ex * Math.cos(tilt) - ey * Math.sin(tilt),
              nucleus.y + ex * Math.sin(tilt) + ey * Math.cos(tilt),
              2.6 - trail * 0.25, primary, 1 - trail / 8,
            )
          }
        }
      }
      context.globalAlpha = 1
      frame = requestAnimationFrame(paint)
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      if (!pointer) Object.assign(nucleus, { x: event.clientX, y: event.clientY })
      pointer = { x: event.clientX, y: event.clientY }
    }
    const onDown = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') waves.push({ x: event.clientX, y: event.clientY, r: 8 })
    }
    const onLeave = () => { pointer = null }

    resize()
    frame = requestAnimationFrame(paint)
    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return <canvas ref={canvasRef} className="molecular-cursor-field" aria-hidden="true" />
}
