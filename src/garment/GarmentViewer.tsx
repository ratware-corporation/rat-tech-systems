import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import type { Garment } from '../commerce/garments'
import type { createGarmentScene } from './garmentScene'

export function GarmentViewer({
  garment,
  title,
  fallback,
}: {
  garment: Garment
  title: string
  fallback: ReactNode
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef<ReturnType<typeof createGarmentScene> | null>(null)
  const orientation = useRef({ yaw: 0, dragging: false })
  const drag = useRef<{ id: number; x: number } | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading')

  const canRender = status !== 'failed'

  useEffect(() => {
    if (!canRender) return
    let active = true
    const surface = canvas.current
    if (!surface) return

    void import('./garmentScene').then(({ createGarmentScene }) => {
      if (!active) return
      scene.current = createGarmentScene(surface, garment, () => orientation.current,
        () => setStatus('ready'), () => setStatus('failed'))
    }).catch(() => {
      if (active) setStatus('failed')
    })

    return () => {
      active = false
      scene.current?.dispose()
      scene.current = null
    }
    // The canvas and GPU resources belong to a single open inspection.
  }, [garment, canRender])

  function rotate(yaw: number) {
    orientation.current.yaw += yaw
    scene.current?.requestRender()
  }

  function stopDrag(event: PointerEvent<HTMLCanvasElement>) {
    if (drag.current?.id !== event.pointerId) return
    drag.current = null
    orientation.current.dragging = false
  }

  return (
    <div className='garment-viewer' data-status={status}>
      {status === 'failed' && <div className='garment-fallback'>{fallback}</div>}
      {canRender && (
        <canvas
          ref={canvas}
          className='garment-canvas'
          aria-label={`Rotate 3D preview of ${title}`}
          aria-hidden={status !== 'ready' || undefined}
          tabIndex={status === 'ready' ? 0 : -1}
          onPointerDown={(event) => {
            if (status !== 'ready' || event.button !== 0 || !event.isPrimary) return
            event.currentTarget.focus({ preventScroll: true })
            event.currentTarget.setPointerCapture(event.pointerId)
            drag.current = { id: event.pointerId, x: event.clientX }
            orientation.current.dragging = true
          }}
          onPointerMove={(event) => {
            const previous = drag.current
            if (!previous || previous.id !== event.pointerId) return
            rotate((event.clientX - previous.x) * .013)
            drag.current = { id: previous.id, x: event.clientX }
          }}
          onPointerUp={stopDrag}
          onPointerCancel={stopDrag}
          onLostPointerCapture={stopDrag}
          onKeyDown={(event) => {
            if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
            const direction = { ArrowLeft: -1, ArrowRight: 1, a: -1, d: 1 }[event.key]
            if (!direction) return
            event.preventDefault()
            event.stopPropagation()
            rotate(direction * Math.PI / 8)
          }}
        />
      )}
      {status !== 'ready' && (
        <span className='garment-status' role='status'>
          {status === 'loading' ? 'Loading 3D preview…' : '3D preview unavailable'}
        </span>
      )}
    </div>
  )
}
