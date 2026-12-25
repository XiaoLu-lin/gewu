import { useEffect, useRef, useState } from 'react'
import { Slider } from '@/components/ui/slider'
import { Button } from '@/components/ui/button'
import { snd } from '@/hooks/useSound'
import { fmtNum } from '@/lib/math'

const SPAN = 5 // 坐标轴显示 -5..5

function cssVar(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback
}

// 原始三角形顶点（第一象限）
const TRI = [
  { x: 1, y: 1 },
  { x: 4, y: 1 },
  { x: 1, y: 3 },
]
const LABELS = ['A', 'B', 'C']

function rotate(p: { x: number; y: number }, deg: number) {
  const r = (deg * Math.PI) / 180
  return { x: p.x * Math.cos(r) - p.y * Math.sin(r), y: p.x * Math.sin(r) + p.y * Math.cos(r) }
}

function draw(canvas: HTMLCanvasElement, deg: number) {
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

  const cx = w / 2
  const cy = h / 2
  const s = Math.min(w, h) / (SPAN * 2)
  const X = (x: number) => cx + x * s
  const Y = (y: number) => cy - y * s
  const ink = cssVar('--foreground', '#37352f')
  const grape = cssVar('--gw-grape', '#5645d4')
  const coral = cssVar('--gw-coral', '#dd5b00')
  const teal = cssVar('--gw-teal', '#2a9d99')

  // 网格 + 轴
  ctx.strokeStyle = ink
  ctx.globalAlpha = 0.08
  ctx.lineWidth = 1
  for (let g = -SPAN; g <= SPAN; g++) {
    ctx.beginPath()
    ctx.moveTo(X(g), 0)
    ctx.lineTo(X(g), h)
    ctx.moveTo(0, Y(g))
    ctx.lineTo(w, Y(g))
    ctx.stroke()
  }
  ctx.globalAlpha = 0.5
  ctx.lineWidth = 1.4
  ctx.beginPath()
  ctx.moveTo(0, Y(0))
  ctx.lineTo(w, Y(0))
  ctx.moveTo(X(0), 0)
  ctx.lineTo(X(0), h)
  ctx.stroke()
  ctx.globalAlpha = 1

  const rotated = TRI.map((p) => rotate(p, deg))

  // 原三角形（实心）
  ctx.fillStyle = grape
  ctx.globalAlpha = 0.18
  ctx.beginPath()
  TRI.forEach((p, i) => (i ? ctx.lineTo(X(p.x), Y(p.y)) : ctx.moveTo(X(p.x), Y(p.y))))
  ctx.closePath()
  ctx.fill()
  ctx.globalAlpha = 1
  ctx.strokeStyle = grape
  ctx.lineWidth = 2
  ctx.stroke()

  // 旋转后三角形（虚线）
  ctx.strokeStyle = coral
  ctx.lineWidth = 2
  ctx.setLineDash([6, 4])
  ctx.beginPath()
  rotated.forEach((p, i) => (i ? ctx.lineTo(X(p.x), Y(p.y)) : ctx.moveTo(X(p.x), Y(p.y))))
  ctx.closePath()
  ctx.stroke()
  ctx.setLineDash([])
  ctx.fillStyle = coral
  ctx.globalAlpha = 0.14
  ctx.fill()
  ctx.globalAlpha = 1

  // 对应顶点连线（绕中心扫过的弧）+ 顶点标注
  ctx.font = '600 12px ui-sans-serif, system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  TRI.forEach((p, i) => {
    ctx.fillStyle = grape
    ctx.beginPath()
    ctx.arc(X(p.x), Y(p.y), 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = ink
    ctx.fillText(LABELS[i], X(p.x) + 10, Y(p.y) - 8)

    ctx.fillStyle = coral
    ctx.beginPath()
    ctx.arc(X(rotated[i].x), Y(rotated[i].y), 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillText(`${LABELS[i]}′`, X(rotated[i].x) + 11, Y(rotated[i].y) - 8)

    // 半径（中心到顶点）等长示意
    ctx.strokeStyle = teal
    ctx.globalAlpha = 0.5
    ctx.lineWidth = 1.2
    ctx.setLineDash([3, 3])
    ctx.beginPath()
    ctx.moveTo(X(0), Y(0))
    ctx.lineTo(X(p.x), Y(p.y))
    ctx.moveTo(X(0), Y(0))
    ctx.lineTo(X(rotated[i].x), Y(rotated[i].y))
    ctx.stroke()
    ctx.setLineDash([])
    ctx.globalAlpha = 1
  })
}

/** 旋转实验台：拨动角度，看三角形绕原点刚性旋转，对应顶点到中心距离不变。 */
export function RotateLab() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [deg, setDeg] = useState(0)

  useEffect(() => {
    if (canvasRef.current) draw(canvasRef.current, deg)
  }, [deg])

  const snapTo = (d: number) => {
    setDeg(d)
    snd.tick()
  }

  const a = rotate(TRI[0], deg)

  return (
    <div>
      <div className="rounded-2xl border border-border bg-card p-2 shadow-sm">
        <canvas ref={canvasRef} className="h-[320px] w-full touch-none select-none" aria-label="旋转三角形" />
      </div>
      <div className="mt-4 flex items-center gap-4">
        <span className="w-16 shrink-0 font-mono text-sm text-text-2">{fmtNum(deg)}°</span>
        <Slider
          value={[deg]}
          min={0}
          max={360}
          step={5}
          onValueChange={([v]) => {
            setDeg(v)
            snd.scrub(v / 60 + 1)
          }}
          aria-label="旋转角度"
        />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {[90, 180, 270, 360].map((d) => (
          <Button key={d} size="sm" variant="soft" onClick={() => snapTo(d)}>
            {d}°
          </Button>
        ))}
        <span className="rounded-full border border-border bg-muted/50 px-3 py-1 text-[13px]">
          <span className="text-text-3">A′ 坐标：</span>
          <span className="font-mono font-medium">
            ({fmtNum(a.x)}, {fmtNum(a.y)})
          </span>
        </span>
        <span className="rounded-full border border-dashed border-input px-3 py-1 text-[13px] text-text-3">
          绿色虚线：|OA| 恒等于 |OA′|
        </span>
      </div>
    </div>
  )
}
