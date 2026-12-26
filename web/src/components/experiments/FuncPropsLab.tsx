import { useEffect, useRef, useState } from 'react'
import { Slider } from '@/components/ui/slider'
import { Button } from '@/components/ui/button'
import { snd } from '@/hooks/useSound'
import { fmtNum } from '@/lib/math'

type Kind = 'odd' | 'even' | 'general'

const KINDS: { key: Kind; label: string; expr: string }[] = [
  { key: 'odd', label: '奇函数', expr: 'y = ax³ + bx' },
  { key: 'even', label: '偶函数', expr: 'y = ax² + b' },
  { key: 'general', label: '一般函数', expr: 'y = ax² + bx' },
]

const W = 520
const H = 300
const X = (x: number) => W / 2 + x * 56
const Y = (y: number) => H / 2 - y * 16

function cssVar(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback
}

function fn(kind: Kind, a: number, b: number, x: number): number {
  return kind === 'odd' ? a * x * x * x + b * x : kind === 'even' ? a * x * x + b : a * x * x + b * x
}

/** 函数性质：切换奇偶类型并调参数，观察对称性与增减区间。 */
export function FuncPropsLab() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [kind, setKind] = useState<Kind>('even')
  const [a, setA] = useState(1)
  const [b, setB] = useState(0)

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
    ctx.globalAlpha = 0.3
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.moveTo(14, Y(0))
    ctx.lineTo(W - 14, Y(0))
    ctx.moveTo(X(0), 10)
    ctx.lineTo(X(0), H - 10)
    ctx.stroke()
    ctx.globalAlpha = 1
    ctx.fillStyle = muted
    ctx.font = '11px ui-monospace, monospace'
    ctx.textAlign = 'right'
    ctx.fillText('O', X(0) - 6, Y(0) + 14)
    ctx.textAlign = 'left'
    ctx.fillText('x', W - 20, Y(0) - 6)

    // 对称轴 / 对称中心提示
    if (kind === 'even') {
      ctx.strokeStyle = teal
      ctx.globalAlpha = 0.6
      ctx.setLineDash([5, 4])
      ctx.beginPath()
      ctx.moveTo(X(0), 12)
      ctx.lineTo(X(0), H - 12)
      ctx.stroke()
      ctx.setLineDash([])
      ctx.globalAlpha = 1
      ctx.fillStyle = teal
      ctx.font = '11px ui-sans-serif, system-ui, sans-serif'
      ctx.textAlign = 'left'
      ctx.fillText('关于 y 轴对称', X(0) + 8, 26)
    } else if (kind === 'odd') {
      ctx.fillStyle = teal
      ctx.beginPath()
      ctx.arc(X(0), Y(0), 4, 0, Math.PI * 2)
      ctx.fill()
      ctx.font = '11px ui-sans-serif, system-ui, sans-serif'
      ctx.textAlign = 'left'
      ctx.fillText('关于原点对称', X(0) + 8, 26)
    } else if (a !== 0) {
      const axis = -b / (2 * a)
      ctx.strokeStyle = teal
      ctx.globalAlpha = 0.6
      ctx.setLineDash([5, 4])
      ctx.beginPath()
      ctx.moveTo(X(axis), 12)
      ctx.lineTo(X(axis), H - 12)
      ctx.stroke()
      ctx.setLineDash([])
      ctx.globalAlpha = 1
      ctx.fillStyle = teal
      ctx.font = '11px ui-sans-serif, system-ui, sans-serif'
      ctx.textAlign = 'left'
      ctx.fillText(`对称轴 x = ${fmtNum(axis)}`, X(axis) + 8, 26)
    }

    // 函数曲线
    ctx.strokeStyle = grape
    ctx.lineWidth = 2.4
    ctx.beginPath()
    for (let px = 12; px <= W - 12; px += 2) {
      const x = (px - W / 2) / 56
      const py = Y(fn(kind, a, b, x))
      if (px === 12) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.stroke()

    // 一对对称点，帮助直观看出 f(-x) 与 f(x) 的关系
    if (kind !== 'general' || a !== 0) {
      const x0 = 1.5
      for (const x of [-x0, x0]) {
        const y = fn(kind, a, b, x)
        if (Math.abs(y) > 8) continue
        ctx.beginPath()
        ctx.arc(X(x), Y(y), 4.5, 0, Math.PI * 2)
        ctx.fillStyle = coral
        ctx.fill()
      }
    }
  }, [kind, a, b])

  const current = KINDS.find((k) => k.key === kind)!
  const parity =
    kind === 'odd' ? '奇函数：f(−x) = −f(x)' : kind === 'even' ? '偶函数：f(−x) = f(x)' : '非奇非偶（除非 b = 0）'
  const monotone =
    kind === 'odd'
      ? a >= 0
        ? 'a ≥ 0 时在 ℝ 上单调递增'
        : 'a < 0 时在 ℝ 上单调递减'
      : kind === 'even'
        ? a > 0
          ? 'a > 0：先减后增，x < 0 递减、x > 0 递增'
          : a < 0
            ? 'a < 0：先增后减，x < 0 递增、x > 0 递减'
            : '常数函数，无严格增减'
        : a !== 0
          ? `对称轴 x = ${fmtNum(-b / (2 * a))}，两侧单调性相反`
          : '一次函数，单调性由 b 决定'

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2">
        {KINDS.map((k) => (
          <Button
            key={k.key}
            variant={kind === k.key ? 'default' : 'outline'}
            size="sm"
            onClick={() => {
              setKind(k.key)
              snd.pick()
            }}
          >
            {k.label} {k.expr}
          </Button>
        ))}
      </div>
      <div className="rounded-2xl border border-border bg-card p-2 shadow-sm">
        <canvas ref={canvasRef} className="aspect-[520/300] w-full touch-none select-none" aria-label="函数奇偶性与单调性" />
      </div>
      <div className="mt-3 space-y-2">
        <div className="flex items-center gap-3">
          <span className="w-24 shrink-0 font-mono text-xs text-text-2">系数 a = {fmtNum(a)}</span>
          <Slider
            value={[a]}
            min={-2}
            max={2}
            step={0.5}
            onValueChange={([v]) => {
              setA(v)
              snd.scrub(Math.abs(v))
            }}
            aria-label="系数 a"
          />
        </div>
        <div className="flex items-center gap-3">
          <span className="w-24 shrink-0 font-mono text-xs text-text-2">系数 b = {fmtNum(b)}</span>
          <Slider
            value={[b]}
            min={-3}
            max={3}
            step={0.5}
            onValueChange={([v]) => {
              setB(v)
              snd.scrub(Math.abs(v))
            }}
            aria-label="系数 b"
          />
        </div>
      </div>
      <p className="mt-3 text-center text-sm font-medium text-primary">{parity}</p>
      <p className="mt-1 text-center text-xs text-text-2">{monotone}</p>
      <p className="mt-2 text-center text-xs text-text-3">当前：{current.expr.replace('a', String(a)).replace('b', String(b))}</p>
    </div>
  )
}
