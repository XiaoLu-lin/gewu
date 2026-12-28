import { useCanvasDrag } from '@/hooks/useCanvasDrag'
import { useCallback, useEffect, useRef, useState } from 'react'
import { snd } from '@/hooks/useSound'

function cssVar(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback
}

const QUAD = (x: number, y: number) =>
  x > 0 && y > 0 ? '第一象限' : x < 0 && y > 0 ? '第二象限' : x < 0 && y < 0 ? '第三象限' : x > 0 && y < 0 ? '第四象限' : '坐标轴上'

/** 平面直角坐标系三面镜子：拖动 P，看它关于 x 轴、y 轴、原点的对称点怎么变。 */
export function CoordLab() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [pos, setPos] = useState({ x: 3, y: 2 })

  const draw = useCallback(() => {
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
    const unit = Math.min(w, h) / 12
    const cx = w / 2
    const cy = h / 2
    const X = (x: number) => cx + x * unit
    const Y = (y: number) => cy - y * unit

    ctx.strokeStyle = ink
    ctx.globalAlpha = 0.12
    ctx.lineWidth = 1
    for (let g = -5; g <= 5; g++) {
      ctx.beginPath()
      ctx.moveTo(X(g), Y(-5.5))
      ctx.lineTo(X(g), Y(5.5))
      ctx.moveTo(X(-5.5), Y(g))
      ctx.lineTo(X(5.5), Y(g))
      ctx.stroke()
    }
    ctx.globalAlpha = 0.5
    ctx.lineWidth = 1.4
    ctx.beginPath()
    ctx.moveTo(X(-5.7), Y(0))
    ctx.lineTo(X(5.7), Y(0))
    ctx.moveTo(X(0), Y(-5.7))
    ctx.lineTo(X(0), Y(5.7))
    ctx.stroke()
    ctx.globalAlpha = 1
    ctx.font = '11px ui-sans-serif, system-ui, sans-serif'
    ctx.fillStyle = ink
    ctx.textAlign = 'center'
    for (let g = -5; g <= 5; g += 2) if (g !== 0) { ctx.fillText(String(g), X(g), Y(0) + 14); ctx.fillText(String(g), X(0) - 12, Y(g) + 4) }
    ctx.fillText('x', X(5.7) + 10, Y(0) + 4)
    ctx.fillText('y', X(0), Y(5.7) - 6)

    const pts = [
      { x: pos.x, y: pos.y, color: cssVar('--gw-grape', '#5645d4'), label: `P(${fmt(pos.x)}, ${fmt(pos.y)})`, r: 7 },
      { x: pos.x, y: -pos.y, color: cssVar('--gw-teal', '#2a9d99'), label: `(${fmt(pos.x)}, ${fmt(-pos.y)})`, r: 5 },
      { x: -pos.x, y: pos.y, color: cssVar('--gw-coral', '#dd5b00'), label: `(${fmt(-pos.x)}, ${fmt(pos.y)})`, r: 5 },
      { x: -pos.x, y: -pos.y, color: cssVar('--gw-amber', '#0075de'), label: `(${fmt(-pos.x)}, ${fmt(-pos.y)})`, r: 5 },
    ]
    // 连线
    ctx.setLineDash([5, 4])
    ctx.lineWidth = 1.2
    const link = (a: { x: number; y: number }, b: { x: number; y: number }) => {
      ctx.beginPath()
      ctx.moveTo(X(a.x), Y(a.y))
      ctx.lineTo(X(b.x), Y(b.y))
      ctx.stroke()
    }
    ctx.strokeStyle = ink
    ctx.globalAlpha = 0.4
    link(pts[0], pts[1])
    link(pts[0], pts[2])
    link(pts[0], pts[3])
    ctx.globalAlpha = 1
    ctx.setLineDash([])

    for (const pt of pts) {
      ctx.fillStyle = pt.color
      ctx.beginPath()
      ctx.arc(X(pt.x), Y(pt.y), pt.r, 0, Math.PI * 2)
      ctx.fill()
      if (pt.r > 6) {
        ctx.strokeStyle = '#fff'
        ctx.lineWidth = 2
        ctx.stroke()
      }
      ctx.fillStyle = pt.color
      ctx.font = '600 12px ui-sans-serif, system-ui, sans-serif'
      ctx.textAlign = 'left'
      ctx.fillText(pt.label, X(pt.x) + 10, Y(pt.y) - 8)
    }
  }, [pos])

  useEffect(() => {
    draw()
  }, [draw])

  const onPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const unit = Math.min(rect.width, rect.height) / 12
    const gx = Math.round((e.clientX - rect.left - rect.width / 2) / unit * 2) / 2
    const gy = Math.round((rect.height / 2 - (e.clientY - rect.top)) / unit * 2) / 2
    const nx = Math.max(-5, Math.min(5, gx))
    const ny = Math.max(-5, Math.min(5, gy))
    if (nx !== pos.x || ny !== pos.y) {
      setPos({ x: nx, y: ny })
      snd.scrub(Math.abs(nx) + Math.abs(ny))
    }
  }

  const drag = useCanvasDrag(
    (width, height) => {
      const unit = Math.min(width, height) / 12
      return [{ x: width / 2 + pos.x * unit, y: height / 2 - pos.y * unit }]
    },
    onPointer,
  )

  return (
    <div>
      <div className="rounded-2xl border border-border bg-card p-2 shadow-sm">
        <canvas
          ref={canvasRef}
          className="h-[340px] w-full touch-none select-none"
          aria-label="坐标系对称实验"
          {...drag}
        />
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-[13px]">
        <span className="rounded-full bg-gw-grape-soft px-3 py-1 font-mono text-gw-grape">
          P({fmt(pos.x)}, {fmt(pos.y)})
        </span>
        <span className="rounded-full bg-gw-teal-soft px-3 py-1 font-mono text-gw-teal">x 轴镜 ({fmt(pos.x)}, {fmt(-pos.y)})</span>
        <span className="rounded-full bg-gw-coral-soft px-3 py-1 font-mono text-gw-coral">y 轴镜 ({fmt(-pos.x)}, {fmt(pos.y)})</span>
        <span className="rounded-full bg-gw-amber/10 px-3 py-1 font-mono text-gw-amber">原点镜 ({fmt(-pos.x)}, {fmt(-pos.y)})</span>
        <span className="ml-1 rounded-full border border-border px-3 py-1 text-text-2">{QUAD(pos.x, pos.y)}</span>
      </div>
      <p className="mt-3 text-xs text-text-3">
        记号规律：关于哪根轴对称，哪个坐标就不动，另一个变号；关于原点对称，两个都变号。拖动红点验证一下。
      </p>
    </div>
  )
}

const fmt = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1))
