import { useRef } from 'react'
import type { PointerEvent } from 'react'

type Point = { x: number; y: number }
type CanvasPointer = PointerEvent<HTMLCanvasElement>

export function useCanvasDrag(
  getPoints: (width: number, height: number) => Point[],
  move: (event: CanvasPointer, index: number) => void,
  onStart?: () => void,
  onEnd?: () => void,
) {
  const drag = useRef<{ pointerId: number; index: number } | null>(null)

  function hit(event: CanvasPointer) {
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect()
    let nearest = -1
    let distance = event.pointerType === 'touch' ? 24 : 13
    getPoints(width, height).forEach((point, index) => {
      const gap = Math.hypot(event.clientX - left - point.x, event.clientY - top - point.y)
      if (gap <= distance) {
        distance = gap
        nearest = index
      }
    })
    return nearest
  }

  function finish(event: CanvasPointer) {
    if (drag.current?.pointerId !== event.pointerId) return
    drag.current = null
    event.currentTarget.style.cursor = ''
    if (event.type === 'pointerup') onEnd?.()
  }

  return {
    onPointerEnter(event: CanvasPointer) {
      if (!drag.current) event.currentTarget.style.cursor = hit(event) >= 0 ? 'grab' : ''
    },
    onPointerLeave(event: CanvasPointer) {
      if (!drag.current) event.currentTarget.style.cursor = ''
    },
    onPointerDown(event: CanvasPointer) {
      if (event.button !== 0 || drag.current) return
      const index = hit(event)
      if (index < 0) return
      event.currentTarget.setPointerCapture(event.pointerId)
      drag.current = { pointerId: event.pointerId, index }
      event.currentTarget.style.cursor = 'grabbing'
      onStart?.()
    },
    onPointerMove(event: CanvasPointer) {
      if (drag.current?.pointerId === event.pointerId) {
        move(event, drag.current.index)
      } else if (!drag.current) {
        event.currentTarget.style.cursor = hit(event) >= 0 ? 'grab' : ''
      }
    },
    onPointerUp(event: CanvasPointer) {
      finish(event)
      if (!drag.current) event.currentTarget.style.cursor = hit(event) >= 0 ? 'grab' : ''
    },
    onPointerCancel: finish,
    onLostPointerCapture: finish,
  }
}
