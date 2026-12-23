import { useEffect, useRef } from 'react'

interface Point {
  x: number
  y: number
}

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
    let ratio = 1
    let cursor: Point | null = null
    let nodes: Point[] = []
    let frame = 0
    let fadeTimer = 0

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      ratio = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      const columns = Math.ceil(width / 145)
      const rows = Math.ceil(height / 145)
      nodes = Array.from({ length: columns * rows }, (_, index) => {
        const column = index % columns
        const row = Math.floor(index / columns)
        const jitterX = Math.sin(index * 17.31) * 0.24
        const jitterY = Math.cos(index * 13.17) * 0.24
        return {
          x: (column + 0.5 + jitterX) * width / columns,
          y: (row + 0.5 + jitterY) * height / rows,
        }
      })
    }

    const paint = () => {
      frame = 0
      context.clearRect(0, 0, width, height)
      if (!cursor) return
      const nearby = nodes.filter((node) => Math.hypot(node.x - cursor!.x, node.y - cursor!.y) < 190)
      context.lineWidth = 1
      for (const node of nearby) {
        const distance = Math.hypot(node.x - cursor.x, node.y - cursor.y)
        context.strokeStyle = `rgba(67,198,245,${(1 - distance / 190) * 0.28})`
        context.beginPath()
        context.moveTo(cursor.x, cursor.y)
        context.lineTo(node.x, node.y)
        context.stroke()
        context.fillStyle = `rgba(153,226,250,${(1 - distance / 190) * 0.55})`
        context.beginPath()
        context.arc(node.x, node.y, 2.2, 0, Math.PI * 2)
        context.fill()
      }
      context.strokeStyle = 'rgba(67,198,245,.68)'
      context.lineWidth = 1.2
      context.beginPath()
      context.arc(cursor.x, cursor.y, 10, 0, Math.PI * 2)
      context.stroke()
    }

    const schedulePaint = () => {
      if (!frame) frame = requestAnimationFrame(paint)
    }

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      window.clearTimeout(fadeTimer)
      cursor = { x: event.clientX, y: event.clientY }
      canvas.classList.add('is-active')
      schedulePaint()
    }

    const onPointerLeave = () => {
      cursor = null
      canvas.classList.remove('is-active')
      fadeTimer = window.setTimeout(() => context.clearRect(0, 0, width, height), 220)
    }

    resize()
    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerleave', onPointerLeave)
    return () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerleave', onPointerLeave)
      if (frame) cancelAnimationFrame(frame)
      window.clearTimeout(fadeTimer)
    }
  }, [])

  return <canvas ref={canvasRef} className="molecular-cursor-field" aria-hidden="true" />
}
