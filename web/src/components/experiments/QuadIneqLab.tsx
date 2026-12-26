import { useEffect, useRef, useState } from 'react'
import { Slider } from '@/components/ui/slider'
import { Button } from '@/components/ui/button'
import { snd } from '@/hooks/useSound'
import { fmtNum } from '@/lib/math'

type Op = '>' | '>=' | '<' | '<='

const OPS: { key: Op; label: string }[] = [
  { key: '>', label: 'y > 0' },
  { key: '>=', label: 'y ≥ 0' },
  { key: '<', label: 'y < 0' },
  { key: '<=', label: 'y ≤ 0' },
]

const W = 520
const H = 300
const X = (x: number) => W / 2 + x * 44
const Y = (y: number) => H * 0.58 - y * 16

function cssVar(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback
}

/** 一元二次不等式：拖动两根，看抛物线在 x 轴上方/下方的解集区间。 */
export function QuadIneqLab() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [r1, setR1] = useState(-2)
  const [r2, setR2] = useState(2)
  const [op, setOp] = useState<Op>('>')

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

    // 坐标轴
    ctx.strokeStyle = ink
    ctx.globalAlpha = 0.35
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.moveTo(16, Y(0))
    ctx.lineTo(W - 16, Y(0))
    ctx.moveTo(X(0), 12)
    ctx.lineTo(X(0), H - 12)
    ctx.stroke()
    ctx.globalAlpha = 1
    ctx.fillStyle = muted
    ctx.font = '11px ui-monospace, monospace'
    ctx.textAlign = 'right'
    ctx.fillText('O', X(0) - 6, Y(0) + 14)
    ctx.textAlign = 'left'
    ctx.fillText('x', W - 20, Y(0) - 6)

    // 解集区间（画在 x 轴上方）
    const outside = op === '>' || op === '>='
    const closed = op === '>=' || op === '<='
    ctx.strokeStyle = teal
    ctx.lineWidth = 6
    ctx.lineCap = 'round'
    const bar = Y(0) - 12
    const drawBar = (x1: number, x2: number) => {
      ctx.beginPath()
      ctx.moveTo(X(x1), bar)
      ctx.lineTo(X(x2), bar)
      ctx.stroke()
    }
    if (outside) {
      drawBar(-5.2, r1)
      drawBar(r2, 5.2)
    } else {
      drawBar(r1, r2)
    }

    // 抛物线 y = (x - r1)(x - r2)
    ctx.strokeStyle = grape
    ctx.lineWidth = 2.4
    ctx.beginPath()
    for (let px = 12; px <= W - 12; px += 2) {
      const x = (px - W / 2) / 44
      const y = (x - r1) * (x - r2)
      const py = Y(y)
      if (px === 12) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.stroke()

    // 两根标记：含等号实心，否则空心
    for (const root of [r1, r2]) {
      ctx.beginPath()
      ctx.arc(X(root), bar, 5.5, 0, Math.PI * 2)
      ctx.fillStyle = closed ? teal : '#ffffff'
      ctx.fill()
      ctx.strokeStyle = teal
      ctx.lineWidth = 2
      ctx.stroke()
      ctx.fillStyle = coral
      ctx.font = '600 11px ui-monospace, monospace'
      ctx.textAlign = 'center'
      ctx.fillText(fmtNum(root), X(root), Y(0) + 18)
    }
  }, [r1, r2, op])

  const outside = op === '>' || op === '>='
  const closed = op === '>=' || op === '<='
  const left = closed ? '≤' : '<'
  const right = closed ? '≥' : '>'
  const answer = outside
    ? `x ${left} ${fmtNum(r1)} 或 x ${right} ${fmtNum(r2)}`
    : `${fmtNum(r1)} ${left} x ${right} ${fmtNum(r2)}`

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
            {o.label}
          </Button>
        ))}
      </div>
      <div className="rounded-2xl border border-border bg-card p-2 shadow-sm">
        <canvas ref={canvasRef} className="aspect-[520/300] w-full touch-none select-none" aria-label="一元二次不等式图象" />
      </div>
      <div className="mt-3 space-y-2">
        <div className="flex items-center gap-3">
          <span className="w-24 shrink-0 font-mono text-xs text-text-2">左根 r₁ = {fmtNum(r1)}</span>
          <Slider
            value={[r1]}
            min={-4}
            max={2}
            step={0.5}
            onValueChange={([v]) => {
              setR1(Math.min(v, r2 - 0.5))
              snd.scrub(Math.abs(v))
            }}
            aria-label="左根"
          />
        </div>
        <div className="flex items-center gap-3">
          <span className="w-24 shrink-0 font-mono text-xs text-text-2">右根 r₂ = {fmtNum(r2)}</span>
          <Slider
            value={[r2]}
            min={-2}
            max={4}
            step={0.5}
            onValueChange={([v]) => {
              setR2(Math.max(v, r1 + 0.5))
              snd.scrub(Math.abs(v))
            }}
            aria-label="右根"
          />
        </div>
      </div>
      <p className="mt-3 text-center text-sm">
        <span className="font-mono text-text-2">(x − {fmtNum(r1)})(x − {fmtNum(r2)}) {op} 0</span>
        <span className="mx-2 text-text-3">⇒</span>
        <span className="font-mono font-semibold text-gw-teal">{answer}</span>
      </p>
      <p className="mt-2 text-xs text-text-3">青色粗线是解集；空心点表示取不到等号，实心点表示能取到。</p>
    </div>
  )
}
