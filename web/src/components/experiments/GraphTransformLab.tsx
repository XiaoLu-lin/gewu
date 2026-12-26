import { useEffect, useRef, useState } from 'react'
import { snd } from '@/hooks/useSound'
import { Slider } from '@/components/ui/slider'
import { fmtNum } from '@/lib/math'

function cssVar(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback
}

/** y = a·sin(bx + c) + d：四个滑杆各管一样事，原曲线留作幽灵参照。 */
export function GraphTransformLab() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [A, setA] = useState(1)
  const [B, setB] = useState(1)
  const [Cc, setCc] = useState(0)
  const [D, setD] = useState(0)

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
    const unit = Math.min(w / 13, h / 8)
    const cx = w / 2
    const cy = h / 2
    const X = (x: number) => cx + x * unit
    const Y = (y: number) => cy - y * unit

    ctx.strokeStyle = ink
    ctx.globalAlpha = 0.4
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.moveTo(X(-6.4), Y(0))
    ctx.lineTo(X(6.4), Y(0))
    ctx.moveTo(X(0), Y(-3.9))
    ctx.lineTo(X(0), Y(3.9))
    ctx.stroke()
    ctx.globalAlpha = 0.25
    ctx.font = '10px ui-sans-serif, system-ui, sans-serif'
    ctx.fillStyle = ink
    ctx.textAlign = 'center'
    for (let g = -6; g <= 6; g += 2) ctx.fillText(String(g), X(g), Y(0) + 14)
    ctx.globalAlpha = 1

    const plot = (fn: (x: number) => number, color: string, width: number, dash: number[], alpha: number) => {
      ctx.strokeStyle = color
      ctx.lineWidth = width
      ctx.globalAlpha = alpha
      if (dash.length) ctx.setLineDash(dash)
      ctx.beginPath()
      for (let x = -6.4; x <= 6.4; x += 0.04) {
        const px = X(x)
        const py = Y(fn(x))
        if (x === -6.4) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.stroke()
      ctx.setLineDash([])
      ctx.globalAlpha = 1
    }

    plot((x) => Math.sin(x), ink, 1.8, [5, 5], 0.35)
    plot((x) => A * Math.sin(B * x + Cc) + D, grape, 2.6, [], 1)
  }, [A, B, Cc, D])

  return (
    <div>
      <div className="rounded-2xl border border-border bg-card p-2 shadow-sm">
        <canvas ref={canvasRef} className="h-[300px] w-full select-none" aria-label="正弦曲线图象变换" />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {(
          [
            ['a 振幅', A, setA, 0.2, 3, 0.1],
            ['b 频率', B, setB, 0.2, 3, 0.1],
            ['c 左右移', Cc, setCc, -3.14, 3.14, 0.1],
            ['d 上下移', D, setD, -2, 2, 0.1],
          ] as const
        ).map(([label, v, set, min, max, step]) => (
          <div key={label} className="flex items-center gap-3 text-sm">
            <span className="w-16 shrink-0 text-text-2">{label}</span>
            <Slider value={[v]} min={min} max={max} step={step} onValueChange={([x]) => { set(x); snd.scrub(Math.abs(x)) }} aria-label={label} className="flex-1" />
            <span className="w-10 text-right font-mono text-xs">{fmtNum(v)}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 rounded-xl border border-border bg-muted/40 px-4 py-2.5 text-center font-mono text-sm">
        y = {fmtNum(A)} · sin({fmtNum(B)}x {Cc >= 0 ? '+' : '−'} {fmtNum(Math.abs(Cc))}) {D >= 0 ? '+' : '−'} {fmtNum(Math.abs(D))}
      </div>
      <p className="mt-3 text-xs text-text-3">
        灰色虚线是原版的 y = sin x：a 拉高低、b 压密稀、c 推左推右、d 整体升降——每个字母只干一件事。
      </p>
    </div>
  )
}
