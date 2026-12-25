import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { snd } from '@/hooks/useSound'
import { fmtNum } from '@/lib/math'

type Pt = { x: number; y: number }

function cssVar(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback
}

const INIT: Pt[] = [
  { x: -2, y: 1 },
  { x: -5, y: 2 },
  { x: -3, y: 4 },
]

/** 图形魔镜：拖动左侧三角形顶点，镜像实时同步——到对称轴的距离永远相等。 */
export function MirrorLab() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [pts, setPts] = useState<Pt[]>(INIT)
  const dragRef = useRef<number | null>(null)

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
    const unit = Math.min(w / 13, h / 9.5)
    const cx = w / 2
    const cy = h * 0.55
    const X = (x: number) => cx + x * unit
    const Y = (y: number) => cy - y * unit

    // 网格
    ctx.strokeStyle = ink
    ctx.globalAlpha = 0.08
    ctx.lineWidth = 1
    for (let g = -6; g <= 6; g++) {
      ctx.beginPath()
      ctx.moveTo(X(g), Y(-4))
      ctx.lineTo(X(g), Y(5))
      ctx.moveTo(X(-6), Y(g))
      ctx.lineTo(X(6), Y(g))
      ctx.stroke()
    }
    ctx.globalAlpha = 1

    // 对称轴
    ctx.strokeStyle = grape
    ctx.lineWidth = 2.4
    ctx.setLineDash([8, 6])
    ctx.beginPath()
    ctx.moveTo(X(0), Y(-4))
    ctx.lineTo(X(0), Y(5))
    ctx.stroke()
    ctx.setLineDash([])
    ctx.fillStyle = grape
    ctx.font = '600 12px ui-sans-serif, system-ui, sans-serif'
    ctx.textAlign = 'left'
    ctx.fillText('镜面 x = 0', X(0) + 8, Y(4.7))

    const poly = (p: Pt[], fill: string, stroke: string, dashed: boolean) => {
      ctx.fillStyle = fill
      ctx.globalAlpha = 0.25
      ctx.beginPath()
      p.forEach((q, i) => (i === 0 ? ctx.moveTo(X(q.x), Y(q.y)) : ctx.lineTo(X(q.x), Y(q.y))))
      ctx.closePath()
      ctx.fill()
      ctx.globalAlpha = 1
      ctx.strokeStyle = stroke
      ctx.lineWidth = 2
      if (dashed) ctx.setLineDash([6, 4])
      ctx.stroke()
      if (dashed) ctx.setLineDash([])
    }

    const mirror = pts.map((p) => ({ x: -p.x, y: p.y }))
    poly(pts, coral, coral, false)
    poly(mirror, grape, grape, true)

    // 连线与距离标注
    ctx.strokeStyle = ink
    ctx.globalAlpha = 0.4
    ctx.lineWidth = 1.2
    pts.forEach((p, i) => {
      ctx.setLineDash([3, 3])
      ctx.beginPath()
      ctx.moveTo(X(p.x), Y(p.y))
      ctx.lineTo(X(mirror[i].x), Y(mirror[i].y))
      ctx.stroke()
      ctx.setLineDash([])
    })
    ctx.globalAlpha = 1

    const dot = (p: Pt, color: string, label: string, ghost: boolean) => {
      ctx.fillStyle = color
      ctx.globalAlpha = ghost ? 0.75 : 1
      ctx.beginPath()
      ctx.arc(X(p.x), Y(p.y), ghost ? 5 : 7, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = 1
      ctx.fillStyle = ink
      ctx.font = '600 12px ui-sans-serif, system-ui, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(label, X(p.x), Y(p.y) - 12)
    }
    const names = ['A', 'B', 'C']
    pts.forEach((p, i) => dot(p, coral, names[i], false))
    mirror.forEach((p, i) => dot(p, grape, `${names[i]}′`, true))
  }, [pts])

  const toWorld = (e: React.PointerEvent<HTMLCanvasElement>): Pt => {
    const canvas = canvasRef.current!
    const rect = canvas.getBoundingClientRect()
    const unit = Math.min(rect.width / 13, rect.height / 9.5)
    return {
      x: Math.round(((e.clientX - rect.left - rect.width / 2) / unit) * 2) / 2,
      y: Math.round(((rect.height * 0.55 - (e.clientY - rect.top)) / unit) * 2) / 2,
    }
  }

  return (
    <div>
      <div className="rounded-2xl border border-border bg-card p-2 shadow-sm">
        <canvas
          ref={canvasRef}
          className="h-[320px] w-full touch-none select-none"
          aria-label="镜面对称实验"
          onPointerDown={(e) => {
            const p = toWorld(e)
            let best = -1
            let bd = 1
            pts.forEach((q, i) => {
              const d = Math.hypot(q.x - p.x, q.y - p.y)
              if (d < bd) { bd = d; best = i }
            })
            if (best >= 0) {
              dragRef.current = best
              snd.pick()
              e.currentTarget.setPointerCapture(e.pointerId)
            }
          }}
          onPointerMove={(e) => {
            if (dragRef.current === null) return
            const p = toWorld(e)
            setPts((prev) =>
              prev.map((q, i) =>
                i === dragRef.current
                  ? { x: Math.max(-6, Math.min(-0.5, p.x)), y: Math.max(-3, Math.min(4.5, p.y)) }
                  : q,
              ),
            )
          }}
          onPointerUp={() => (dragRef.current = null)}
        />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-[13px]">
        {pts.map((p, i) => (
          <span key={i} className="rounded-full border border-border bg-muted/50 px-3 py-1 font-mono">
            {['A', 'B', 'C'][i]} 距镜面 {fmtNum(Math.abs(p.x))} 格
          </span>
        ))}
        <Button
          size="sm"
          variant="soft"
          onClick={() => { snd.click(); setPts(INIT) }}
        >
          重置图形
        </Button>
      </div>
      <p className="mt-3 text-xs text-text-3">橙色的你拖，紫虚线的镜中像自动跟——对应点连线被对称轴垂直平分。</p>
    </div>
  )
}
