import { useEffect, useRef, useState } from 'react'
import { snd } from '@/hooks/useSound'
import { Slider } from '@/components/ui/slider'

function cssVar(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback
}

/** 因式分解面积模型：x² + bx + c 拼回长方形，长宽就是 (x+p)(x+q)。 */
export function FactorLab() {
  const [p, setP] = useState(2)
  const [q, setQ] = useState(3)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const b = p + q
  const c = p * q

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

    const grape = cssVar('--gw-grape', '#5645d4')
    const coral = cssVar('--gw-coral', '#dd5b00')
    const teal = cssVar('--gw-teal', '#2a9d99')
    const xLen = 3 // x 按 3 个单位画
    const unit = Math.min((w * 0.82) / (xLen + q), (h * 0.78) / (xLen + p))
    const ox = w * 0.09
    const oy = h * 0.12
    const X = xLen * unit
    const P = p * unit
    const Q = q * unit

    const rect = (x: number, y: number, ww: number, hh: number, color: string, label: string) => {
      ctx.fillStyle = color
      ctx.globalAlpha = 0.2
      ctx.fillRect(x, y, ww, hh)
      ctx.globalAlpha = 1
      ctx.strokeStyle = color
      ctx.lineWidth = 1.6
      ctx.strokeRect(x, y, ww, hh)
      ctx.fillStyle = color
      ctx.font = '600 12px ui-sans-serif, system-ui, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(label, x + ww / 2, y + hh / 2 + 4)
    }

    rect(ox, oy, X, X, grape, 'x²')
    rect(ox + X, oy, Q, X, coral, `${q}x`)
    rect(ox, oy + X, X, P, coral, `${p}x`)
    rect(ox + X, oy + X, Q, P, teal, `${c}`)

    ctx.fillStyle = grape
    ctx.textAlign = 'left'
    ctx.font = '600 13px ui-sans-serif, system-ui, sans-serif'
    ctx.fillText(`宽 = x + ${p}`, ox - 4 + (X + Q) / 2 - 40, oy - 8)
    ctx.save()
    ctx.translate(ox + X + Q + 22, oy + (X + P) / 2 - 44)
    ctx.fillText(`长 = x + ${q}`, 0, 0)
    ctx.restore()
  }, [p, q])

  return (
    <div>
      <div className="rounded-2xl border border-border bg-card p-2 shadow-sm">
        <canvas ref={canvasRef} className="h-[300px] w-full select-none" aria-label="因式分解面积模型" />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {(
          [
            ['p（一条边加的量）', p, setP],
            ['q（另一条边加的量）', q, setQ],
          ] as const
        ).map(([label, v, set]) => (
          <div key={label} className="flex items-center gap-3 text-sm">
            <span className="w-36 shrink-0 text-text-2">{label}</span>
            <Slider value={[v]} min={1} max={6} step={1} onValueChange={([x]) => { set(x); snd.scrub(x) }} aria-label={String(label)} />
            <span className="w-6 text-right font-mono text-xs">{v}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 text-center font-mono text-sm leading-7">
        x² + <span className="text-gw-coral font-semibold">{b}x</span> + <span className="text-gw-teal font-semibold">{c}</span> = (x +{' '}
        <span className="text-gw-coral">{p}</span>)(x + <span className="text-gw-coral">{q}</span>)
      </div>
      <p className="mt-3 text-xs text-text-3">
        两块长方形加起来给出一次项 {p}x + {q}x = {b}x，小方块给出常数 {p}×{q} = {c}——所以"找两个数和为 b、积为 c"
        不是口诀，是在找长方形的两条边。
      </p>
    </div>
  )
}
