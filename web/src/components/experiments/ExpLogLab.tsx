import { useEffect, useRef, useState } from 'react'
import { snd } from '@/hooks/useSound'
import { Slider } from '@/components/ui/slider'
import { fmtNum } from '@/lib/math'

function cssVar(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback
}

/** 指数与对数同桌：两条曲线关于 y = x 翻折，底数 a 一滑，双方同步镜像生长。 */
export function ExpLogLab() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [base, setBase] = useState(2)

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
    const unit = Math.min(w / 9.6, h / 8.4)
    const cx = w * 0.36
    const cy = h * 0.8
    const X = (x: number) => cx + x * unit
    const Y = (y: number) => cy - y * unit

    ctx.strokeStyle = ink
    ctx.globalAlpha = 0.4
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.moveTo(X(-3.5), Y(0))
    ctx.lineTo(X(5.8), Y(0))
    ctx.moveTo(X(0), Y(-0.5))
    ctx.lineTo(X(0), Y(4.4))
    ctx.stroke()
    ctx.globalAlpha = 1

    const plot = (fn: (x: number) => number, from: number, to: number, color: string, width: number, dash: number[]) => {
      ctx.strokeStyle = color
      ctx.lineWidth = width
      if (dash.length) ctx.setLineDash(dash)
      ctx.beginPath()
      let started = false
      for (let x = from; x <= to; x += 0.03) {
        const y = fn(x)
        if (!Number.isFinite(y) || y < -0.4 || y > 4.4) {
          started = false
          continue
        }
        if (!started) {
          ctx.moveTo(X(x), Y(y))
          started = true
        } else ctx.lineTo(X(x), Y(y))
      }
      ctx.stroke()
      ctx.setLineDash([])
    }

    // y = x 对角线
    plot((x) => x, -3.2, 4.4, ink, 1.4, [6, 5])
    plot((x) => Math.pow(base, x), -3.5, Math.min(2.6, 3 / Math.max(Math.log(base), 0.05)), grape, 2.6, [])
    plot((x) => Math.log(x) / Math.log(base), 0.05, 5.6, coral, 2.6, [])

    // 对称点对
    const px = 1
    const py = base
    ctx.fillStyle = grape
    ctx.beginPath()
    ctx.arc(X(px), Y(py), 5.5, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = coral
    ctx.beginPath()
    ctx.arc(X(py), Y(px), 5.5, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = ink
    ctx.globalAlpha = 0.45
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.moveTo(X(px), Y(py))
    ctx.lineTo(X(py), Y(px))
    ctx.stroke()
    ctx.globalAlpha = 1
    ctx.fillStyle = ink
    ctx.font = '600 12px ui-sans-serif, system-ui, sans-serif'
    ctx.textAlign = 'left'
    ctx.fillText(`(${px}, ${fmtNum(py)})`, X(px) + 9, Y(py) - 6)
    ctx.fillText(`(${fmtNum(py)}, ${px})`, X(py) + 9, Y(px) - 6)
    ctx.fillText('y = x', X(4.0), Y(4.1))
    ctx.fillStyle = grape
    ctx.fillText(`y = ${fmtNum(base)}ˣ`, X(1.6), Y(Math.min(4.2, Math.pow(base, 1.6))))
    ctx.fillStyle = coral
    ctx.fillText(`y = log${fmtNum(base)} x`, X(Math.pow(base, 2.2)) + 4, Y(2.2))
  }, [base])

  return (
    <div>
      <div className="rounded-2xl border border-border bg-card p-2 shadow-sm">
        <canvas ref={canvasRef} className="h-[320px] w-full select-none" aria-label="指数与对数函数图像" />
      </div>
      <div className="mt-4 flex items-center gap-3">
        <span className="w-24 shrink-0 font-mono text-sm text-gw-grape">底数 a = {fmtNum(base)}</span>
        <Slider value={[base]} min={0.4} max={3} step={0.1} onValueChange={([v]) => { setBase(v === 1 ? 1.1 : v); snd.scrub(v) }} aria-label="底数" />
      </div>
      <div className="mt-3 flex flex-wrap gap-2 text-[13px]">
        {(
          [
            [`${fmtNum(base)}³`, fmtNum(Math.pow(base, 3))],
            [`log${fmtNum(base)} ${fmtNum(base * base * base * base)}`, '4'],
            ['a > 1', base > 1 ? '两位都是急性子，一路狂奔 ↑' : '指数往下掉、对数往下掉，慢脾气 ↓'],
          ] as const
        ).map(([k, v]) => (
          <span key={k} className="rounded-full border border-border bg-muted/50 px-3 py-1">
            <span className="text-text-3">{k} = </span>
            <span className="font-mono font-medium">{v}</span>
          </span>
        ))}
      </div>
      <p className="mt-3 text-xs text-text-3">
        紫橙两点永远关于灰色对角线对称：指数说「a 的 x 次方是 y」，对数原样反过来说「y 的 a 底对数是 x」。
      </p>
    </div>
  )
}
