import { useCanvasDrag } from '@/hooks/useCanvasDrag'
import { useEffect, useRef, useState } from 'react'
import { snd } from '@/hooks/useSound'
import { Slider } from '@/components/ui/slider'

function cssVar(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback
}

/** 圆周角定理：同一段弧，圆心角永远是圆周角的两倍——拖 A 点怎么动都不破。 */
export function CircleAngleLab({ demo = false }: { demo?: boolean }) {
  const [halfArc, setHalfArc] = useState(40) // 弧 BC 的半张角（圆心侧）
  const [posA, setPosA] = useState(200) // A 在大弧上的位置（度）
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const central = halfArc * 2
  const inscribed = central / 2

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)

    const ink = cssVar('--foreground', '#37352f')
    const grape = cssVar('--gw-grape', '#5645d4')
    const coral = cssVar('--gw-coral', '#dd5b00')
    const teal = cssVar('--gw-teal', '#2a9d99')
    const R = Math.min(w, h) * 0.38
    const cx = w / 2
    const cy = h / 2
    const pt = (deg: number, r = R) => {
      const rad = (deg * Math.PI) / 180
      return { x: cx + r * Math.cos(rad), y: cy - r * Math.sin(rad) }
    }

    // 圆
    ctx.strokeStyle = ink
    ctx.globalAlpha = 0.6
    ctx.lineWidth = 1.8
    ctx.beginPath()
    ctx.arc(cx, cy, R, 0, Math.PI * 2)
    ctx.stroke()
    ctx.globalAlpha = 1

    const B = pt(90 + halfArc)
    const C = pt(90 - halfArc)
    const A = pt(posA)
    const O = { x: cx, y: cy }

    const seg = (p1: { x: number; y: number }, p2: { x: number; y: number }, color: string, width: number, dash: number[] = []) => {
      ctx.strokeStyle = color
      ctx.lineWidth = width
      if (dash.length) ctx.setLineDash(dash)
      ctx.beginPath()
      ctx.moveTo(p1.x, p1.y)
      ctx.lineTo(p2.x, p2.y)
      ctx.stroke()
      ctx.setLineDash([])
    }

    // 弧 BC（下方小弧）着色
    ctx.strokeStyle = teal
    ctx.lineWidth = 5
    ctx.globalAlpha = 0.5
    ctx.beginPath()
    ctx.arc(cx, cy, R, ((90 - halfArc) * Math.PI) / 180, ((90 + halfArc) * Math.PI) / 180, false)
    ctx.stroke()
    ctx.globalAlpha = 1

    // 圆心角
    seg(O, B, grape, 2.2)
    seg(O, C, grape, 2.2)
    // 圆周角
    seg(A, B, coral, 2)
    seg(A, C, coral, 2)

    const dot = (p: { x: number; y: number }, color: string, label: string) => {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(p.x, p.y, 5.5, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = 2
      ctx.stroke()
      ctx.fillStyle = color
      ctx.font = '600 13px ui-sans-serif, system-ui, sans-serif'
      ctx.textAlign = 'center'
      const vx = p.x - cx
      const vy = p.y - cy
      const len = Math.hypot(vx, vy) || 1
      ctx.fillText(label, p.x + (vx / len) * 18, p.y + (vy / len) * 18 + 4)
    }
    dot(B, teal, 'B')
    dot(C, teal, 'C')
    dot(A, coral, 'A（拖我）')
    dot(O, grape, 'O')

    ctx.fillStyle = grape
    ctx.font = '600 12px ui-sans-serif, system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(`${central}°`, cx, cy - 14)
    ctx.fillStyle = coral
    ctx.fillText(`${inscribed}°`, A.x + (cx - A.x) * 0.28, A.y + (cy - A.y) * 0.28)
  }, [halfArc, posA, central, inscribed])

  const onPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const cx = rect.width / 2
    const cy = rect.height / 2
    let ang = (Math.atan2(cy - (e.clientY - rect.top), e.clientX - rect.left - cx) * 180) / Math.PI
    if (ang < 0) ang += 360
    // A 只能待在不含弧 BC（90±halfArc 之间）的大弧上
    const lo = 90 - halfArc
    const hi = 90 + halfArc
    if (ang > lo - 2 && ang < hi + 2) ang = ang < 90 ? lo - 2 : hi + 2
    setPosA(Math.round(ang))
  }

  const drag = useCanvasDrag(
    (width, height) => {
      const radius = Math.min(width, height) * 0.38
      const radians = posA * Math.PI / 180
      return [{ x: width / 2 + radius * Math.cos(radians), y: height / 2 - radius * Math.sin(radians) }]
    },
    onPointer,
  )

  return (
    <div>
      {demo && (
        <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="圆周角演示预设">
          {([
            ['同弧：左侧', 40, 175],
            ['同弧：右侧', 40, 350],
            ['直径所对的直角', 90, 270],
          ] as const).map(([label, arc, point]) => (
            <button
              type="button"
              key={label}
              aria-pressed={halfArc === arc && posA === point}
              className="rounded-lg border border-border bg-card px-3 py-2 text-sm aria-pressed:border-primary aria-pressed:text-primary"
              onClick={() => { setHalfArc(arc); setPosA(point); snd.click() }}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <div className="rounded-2xl border border-border bg-card p-2 shadow-sm">
        <canvas
          ref={canvasRef}
          className="h-[320px] w-full touch-none select-none"
          aria-label="圆周角定理"
          {...drag}
        />
      </div>
      <div className="mt-4 flex items-center gap-3 text-sm">
        <span className="w-36 shrink-0 font-mono text-gw-teal">弧 BC 张角 {central}°</span>
        <Slider value={[halfArc]} min={15} max={90} step={1} onValueChange={([v]) => { setHalfArc(v); setPosA((point) => Math.min(448 - v, Math.max(92 + v, point < 90 ? point + 360 : point)) % 360); snd.scrub(v) }} aria-label="弧的大小" />
      </div>
      <div className="mt-3 flex items-center gap-3 text-sm">
        <span className="w-36 shrink-0 font-mono">点 A 的位置</span>
        <Slider value={[posA < 90 ? posA + 360 : posA]} min={92 + halfArc} max={448 - halfArc} step={1}
          onValueChange={([value]) => { setPosA(value % 360); snd.scrub(value / 10) }} aria-label="点 A 的位置" />
      </div>
      <div className="mt-3 flex flex-wrap justify-center gap-3 font-mono text-sm">
        <span className="rounded-full bg-gw-grape-soft px-4 py-1.5 text-gw-grape">圆心角 ∠BOC = {central}°</span>
        <span className="rounded-full bg-gw-coral-soft px-4 py-1.5 text-gw-coral">圆周角 ∠BAC = {inscribed}°</span>
      </div>
      <p className="mt-3 text-xs text-text-3">
        把 A 沿大弧拖到任何一个位置，橙色角都纹丝不动——同弧所对的圆周角相等，且恒为圆心角的一半。
        特例：弧拉到 180°（直径）时圆周角 = 90°，这就是"直径所对是直角"。
      </p>
    </div>
  )
}
