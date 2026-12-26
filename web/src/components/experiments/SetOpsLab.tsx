import { useEffect, useRef, useState } from 'react'
import { Slider } from '@/components/ui/slider'
import { Button } from '@/components/ui/button'
import { snd } from '@/hooks/useSound'

type Op = 'intersect' | 'union' | 'diff' | 'complement'

const OPS: { key: Op; label: string; expr: string }[] = [
  { key: 'intersect', label: '交集', expr: 'A ∩ B' },
  { key: 'union', label: '并集', expr: 'A ∪ B' },
  { key: 'diff', label: '差集', expr: 'A \\ B' },
  { key: 'complement', label: '补集', expr: '∁ᵤ(A ∪ B)' },
]

const ITEMS = [1, 2, 3, 4, 5, 6, 7, 8, 9]
const W = 520
const H = 310
const R = 90

function cssVar(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback
}

// 逻辑坐标固定，绘制与结果集合共用同一套点位，避免缩放后错位
function pointOf(i: number) {
  return { x: W * (0.24 + (i % 3) * 0.26), y: H * (0.32 + Math.floor(i / 3) * 0.18) }
}
function membership(i: number, sep: number) {
  const ax = (W - sep) / 2
  const p = pointOf(i)
  return {
    a: Math.hypot(p.x - ax, p.y - H / 2) <= R,
    b: Math.hypot(p.x - (ax + sep), p.y - H / 2) <= R,
  }
}
function hit(a: boolean, b: boolean, op: Op) {
  return op === 'intersect' ? a && b : op === 'union' ? a || b : op === 'diff' ? a && !b : !a && !b
}

/** 韦恩图：拖动两圆间距改变重叠，切换交并补看结果集合怎么变。 */
export function SetOpsLab() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [sep, setSep] = useState(90)
  const [op, setOp] = useState<Op>('intersect')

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
    ctx.setTransform((w / W) * dpr, 0, 0, (h / H) * dpr, 0, 0)
    ctx.clearRect(0, 0, W, H)

    const ink = cssVar('--foreground', '#37352f')
    const grape = cssVar('--gw-grape', '#5645d4')
    const coral = cssVar('--gw-coral', '#dd5b00')
    const teal = cssVar('--gw-teal', '#2a9d99')
    const muted = cssVar('--text-3', '#a4a097')

    const ax = (W - sep) / 2
    const bx = ax + sep
    const cy = H / 2

    // 全集 U
    ctx.strokeStyle = ink
    ctx.globalAlpha = 0.25
    ctx.lineWidth = 1.4
    ctx.strokeRect(16, 16, W - 32, H - 32)
    ctx.globalAlpha = 1
    ctx.fillStyle = muted
    ctx.font = '12px ui-sans-serif, system-ui, sans-serif'
    ctx.textAlign = 'left'
    ctx.fillText('U = {1 … 9}', 24, 34)

    const circle = (x: number, color: string, label: string) => {
      ctx.fillStyle = color
      ctx.globalAlpha = 0.08
      ctx.beginPath()
      ctx.arc(x, cy, R, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = 0.75
      ctx.strokeStyle = color
      ctx.lineWidth = 2
      ctx.stroke()
      ctx.globalAlpha = 1
      ctx.fillStyle = color
      ctx.font = '600 14px ui-sans-serif, system-ui, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(label, x, cy - R - 10)
    }
    circle(ax, grape, 'A')
    circle(bx, coral, 'B')

    for (let i = 0; i < ITEMS.length; i++) {
      const p = pointOf(i)
      const m = membership(i, sep)
      const on = hit(m.a, m.b, op)
      ctx.beginPath()
      ctx.arc(p.x, p.y, 14, 0, Math.PI * 2)
      ctx.fillStyle = on ? teal : '#ffffff'
      ctx.fill()
      ctx.strokeStyle = on ? teal : ink
      ctx.globalAlpha = on ? 1 : 0.3
      ctx.lineWidth = 1.5
      ctx.stroke()
      ctx.globalAlpha = 1
      ctx.fillStyle = on ? '#ffffff' : ink
      ctx.font = '600 13px ui-monospace, monospace'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(String(ITEMS[i]), p.x, p.y + 0.5)
      ctx.textBaseline = 'alphabetic'
    }
  }, [sep, op])

  const result = ITEMS.filter((_, i) => {
    const m = membership(i, sep)
    return hit(m.a, m.b, op)
  })
  const current = OPS.find((o) => o.key === op)!

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2">
        {OPS.map((o) => (
          <Button
            key={o.key}
            variant={op === o.key ? 'default' : 'outline'}
            size="sm"
            onClick={() => {
              setOp(o.key)
              snd.pick()
            }}
          >
            {o.label} {o.expr}
          </Button>
        ))}
      </div>
      <div className="rounded-2xl border border-border bg-card p-2 shadow-sm">
        <canvas ref={canvasRef} className="aspect-[520/310] w-full touch-none select-none" aria-label="集合韦恩图" />
      </div>
      <div className="mt-3 flex items-center gap-3">
        <span className="w-28 shrink-0 font-mono text-xs text-text-2">两圆间距</span>
        <Slider
          value={[sep]}
          min={30}
          max={170}
          step={5}
          onValueChange={([v]) => {
            setSep(v)
            snd.scrub(v / 10)
          }}
          aria-label="两圆间距"
        />
      </div>
      <p className="mt-3 text-center text-sm">
        <span className="font-mono font-semibold text-primary">{current.expr}</span>
        <span className="mx-1.5 text-text-3">=</span>
        <span className="font-mono font-semibold text-gw-teal">
          {result.length ? `{ ${result.join(', ')} }` : '∅'}
        </span>
      </p>
      <p className="mt-2 text-xs text-text-3">拖动滑杆让 A、B 靠近或分开，观察交集与并集里的元素如何进出。</p>
    </div>
  )
}
