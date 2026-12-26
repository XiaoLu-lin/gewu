import { useEffect, useRef, useState } from 'react'
import { snd } from '@/hooks/useSound'
import { Slider } from '@/components/ui/slider'
import { fmtNum } from '@/lib/math'

function cssVar(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback
}

const f = (x: number) => (x * x) / 2
const df = (x: number) => x

/** 割线逼近切线：Δx 从 2 缩到 0.05，割线一圈圈躺平贴到曲线上，斜率收敛到 f′(a)。 */
export function TangentLab() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [a, setA] = useState(1)
  const [h, setH] = useState(2)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = canvas.clientWidth
    const ch = canvas.clientHeight
    if (!w || !ch) return
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(ch * dpr)) {
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(ch * dpr)
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, ch)

    const ink = cssVar('--foreground', '#37352f')
    const grape = cssVar('--gw-grape', '#5645d4')
    const coral = cssVar('--gw-coral', '#dd5b00')
    const teal = cssVar('--gw-teal', '#2a9d99')
    const unit = Math.min(w / 9, ch / 7.5)
    const cx = w * 0.42
    const cy = ch * 0.82
    const X = (x: number) => cx + x * unit
    const Y = (y: number) => cy - y * unit

    // 轴
    ctx.strokeStyle = ink
    ctx.globalAlpha = 0.4
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.moveTo(X(-4.4), Y(0))
    ctx.lineTo(X(4.8), Y(0))
    ctx.moveTo(X(0), Y(-0.4))
    ctx.lineTo(X(0), Y(5.6))
    ctx.stroke()
    ctx.globalAlpha = 1

    // y = x²/2
    ctx.strokeStyle = ink
    ctx.globalAlpha = 0.75
    ctx.lineWidth = 2.2
    ctx.beginPath()
    for (let x = -3.4; x <= 3.4; x += 0.05) {
      const px = X(x)
      const py = Y(f(x))
      if (x === -3.4) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.stroke()
    ctx.globalAlpha = 1
    ctx.fillStyle = ink
    ctx.font = '600 12px ui-sans-serif, system-ui, sans-serif'
    ctx.textAlign = 'left'
    ctx.fillText('y = x²/2', X(2.6), Y(f(2.6)) - 10)

    const P = { x: a, y: f(a) }
    const Q = { x: a + h, y: f(a + h) }
    const slope = (Q.y - P.y) / (Q.x - P.x)

    // 切线（真值，青色虚线）
    ctx.strokeStyle = teal
    ctx.globalAlpha = 0.65
    ctx.setLineDash([6, 4])
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.moveTo(X(-4.2), Y(P.y + df(a) * (-4.2 - a)))
    ctx.lineTo(X(4.6), Y(P.y + df(a) * (4.6 - a)))
    ctx.stroke()
    ctx.setLineDash([])
    ctx.globalAlpha = 1

    // 割线
    ctx.strokeStyle = coral
    ctx.lineWidth = 2.4
    ctx.beginPath()
    const dx = Q.x - P.x
    const t0 = -4
    const t1 = 4.4
    ctx.moveTo(X(a + (t0 - a) * 1.4), Y(P.y + slope * ((a + (t0 - a) * 1.4) - P.x)))
    ctx.lineTo(X(a + (t1 - a) * 1.4), Y(P.y + slope * ((a + (t1 - a) * 1.4) - P.x)))
    ctx.stroke()
    void dx

    // P、Q 两点
    const dot = (x: number, y: number, color: string, label: string) => {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(X(x), Y(y), 6, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = 2
      ctx.stroke()
      ctx.fillStyle = ink
      ctx.font = '600 12px ui-sans-serif, system-ui, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(label, X(x), Y(y) - 12)
    }
    dot(P.x, P.y, grape, 'P')
    dot(Q.x, Q.y, coral, 'Q')
  }, [a, h])

  const slope = (f(a + h) - f(a)) / h
  return (
    <div>
      <div className="rounded-2xl border border-border bg-card p-2 shadow-sm">
        <canvas ref={canvasRef} className="h-[320px] w-full select-none" aria-label="割线逼近切线" />
      </div>
      <div className="mt-4 space-y-3">
        <div className="flex items-center gap-3">
          <span className="w-20 shrink-0 font-mono text-sm text-gw-grape">切点 a = {a}</span>
          <Slider value={[a]} min={-2} max={3} step={0.5} onValueChange={([v]) => { setA(v); snd.scrub(Math.abs(v) + 1) }} aria-label="切点横坐标" />
        </div>
        <div className="flex items-center gap-3">
          <span className="w-20 shrink-0 font-mono text-sm text-gw-coral">Δx = {fmtNum(h)}</span>
          <Slider value={[h]} min={0.05} max={2} step={0.05} onValueChange={([v]) => { setH(v); snd.scrub(v * 2) }} aria-label="增量 Δx" />
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2 text-[13px]">
        <span className="rounded-full border border-border bg-muted/50 px-3 py-1">
          割线斜率 = [f(a+Δx) − f(a)] ÷ Δx = <span className="font-mono font-semibold text-gw-coral">{fmtNum(slope)}</span>
        </span>
        <span className="rounded-full border border-teal-500/30 bg-gw-teal/10 px-3 py-1">
          真切线斜率 f′(a) = a = <span className="font-mono font-semibold text-gw-teal">{fmtNum(df(a))}</span>
        </span>
      </div>
      <p className="mt-3 text-xs text-text-3">
        把 Δx 一点点推向 0：橙色割线绕 P 旋转，数字从 {fmtNum((f(a + 2) - f(a)) / 2)} 一路逼近 {fmtNum(df(a))}——导数就是这场逼近的终点。
      </p>
    </div>
  )
}
