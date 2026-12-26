import { useEffect, useRef, useState } from 'react'
import { snd } from '@/hooks/useSound'
import { Slider } from '@/components/ui/slider'
import { fmtNum } from '@/lib/math'

function cssVar(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback
}

/** 一元二次方程：看抛物线 y = x² + bx + c 与 x 轴的交点个数，判别式 Δ 就是"交点预报员"。 */
export function RootsLab() {
  const [b, setB] = useState(-1)
  const [c, setC] = useState(-6)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const delta = b * b - 4 * c
  const roots = delta > 0 ? [(-b + Math.sqrt(delta)) / 2, (-b - Math.sqrt(delta)) / 2] : delta === 0 ? [-b / 2] : []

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
    const unit = Math.min(w / 13, h / 12)
    const cx = w / 2
    const cy = h * 0.55
    const X = (x: number) => cx + x * unit
    const Y = (y: number) => cy - y * unit
    const f = (x: number) => x * x + b * x + c

    ctx.strokeStyle = ink
    ctx.globalAlpha = 0.45
    ctx.lineWidth = 1.3
    ctx.beginPath()
    ctx.moveTo(X(-6.4), Y(0))
    ctx.lineTo(X(6.4), Y(0))
    ctx.moveTo(X(0), Y(-3.4))
    ctx.lineTo(X(0), Y(7.2))
    ctx.stroke()
    ctx.globalAlpha = 0.35
    ctx.font = '10px ui-sans-serif, system-ui, sans-serif'
    ctx.fillStyle = ink
    ctx.textAlign = 'center'
    for (let g = -6; g <= 6; g += 2) if (g !== 0) ctx.fillText(String(g), X(g), Y(0) + 13)
    ctx.globalAlpha = 1

    ctx.strokeStyle = grape
    ctx.lineWidth = 2.6
    ctx.beginPath()
    let started = false
    for (let x = -6.2; x <= 6.2; x += 0.05) {
      const y = f(x)
      if (y > 7.4) {
        started = false
        continue
      }
      if (!started) {
        ctx.moveTo(X(x), Y(y))
        started = true
      } else ctx.lineTo(X(x), Y(y))
    }
    ctx.stroke()

    for (const r of roots) {
      ctx.fillStyle = coral
      ctx.beginPath()
      ctx.arc(X(r), Y(0), 6.5, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = 2
      ctx.stroke()
      ctx.fillStyle = coral
      ctx.font = '600 12px ui-sans-serif, system-ui, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(`x = ${fmtNum(r)}`, X(r), Y(0) + 26)
    }
    // 顶点
    const vx = -b / 2
    const vy = f(vx)
    ctx.fillStyle = ink
    ctx.globalAlpha = 0.6
    ctx.beginPath()
    ctx.arc(X(vx), Y(vy), 3.5, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalAlpha = 1
  }, [b, c, roots])

  const badge =
    delta > 0
      ? { text: 'Δ > 0 · 两个交点，两个根', cls: 'border-gw-teal/40 bg-gw-teal-soft/50 text-gw-teal' }
      : delta === 0
        ? { text: 'Δ = 0 · 相切一点，重根', cls: 'border-gw-amber/40 bg-gw-amber/10 text-gw-amber' }
        : { text: 'Δ < 0 · 悬在半空，无实根', cls: 'border-gw-coral/40 bg-gw-coral-soft/50 text-gw-coral' }

  return (
    <div>
      <div className="rounded-2xl border border-border bg-card p-2 shadow-sm">
        <canvas ref={canvasRef} className="h-[300px] w-full select-none" aria-label="抛物线与 x 轴交点" />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {(
          [
            ['b', b, setB],
            ['c', c, setC],
          ] as const
        ).map(([label, v, set]) => (
          <div key={label} className="flex items-center gap-3 text-sm">
            <span className="w-12 shrink-0 font-mono text-gw-grape">{label} = {v}</span>
            <Slider value={[v]} min={-8} max={8} step={1} onValueChange={([x]) => { set(x); snd.scrub(Math.abs(x)) }} aria-label={label} />
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-3 font-mono text-sm">
        <span>x² {b >= 0 ? '+' : '−'} {Math.abs(b)}x {c >= 0 ? '+' : '−'} {Math.abs(c)} = 0</span>
        <span className={`rounded-full border px-3 py-1 text-[13px] ${badge.cls}`}>
          Δ = b² − 4c = {fmtNum(delta)} · {badge.text}
        </span>
      </div>
      <p className="mt-3 text-xs text-text-3">
        解方程 x² + bx + c = 0 就是问"抛物线什么时候碰到地面（y = 0）"。Δ 是预报员：正报两个、零报一个、负报"今天不落地"。
      </p>
    </div>
  )
}
