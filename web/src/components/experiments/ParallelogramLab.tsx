import { useEffect, useRef, useState } from 'react'
import { snd } from '@/hooks/useSound'
import { Slider } from '@/components/ui/slider'
import { fmtNum } from '@/lib/math'

function cssVar(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback
}

/** 平行四边形面积：沿高剪下左边的三角形，平移补到右边——变出长方形，面积 = 底 × 高。 */
export function ParallelogramLab() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [h, setH] = useState(3)
  const [s, setS] = useState(2)
  const [t, setT] = useState(0)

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

    const unit = Math.min((w * 0.72) / (6 + 4), (ch * 0.62) / 4.5)
    const ox = w * 0.12
    const oy = ch * 0.82
    const X = (x: number) => ox + x * unit
    const Y = (y: number) => oy - y * unit
    const b = 6
    const grape = cssVar('--gw-grape', '#5645d4')
    const coral = cssVar('--gw-coral', '#dd5b00')
    const ink = cssVar('--foreground', '#37352f')
    const tx = t * b

    const tri = (dx: number, fill: string) => {
      ctx.fillStyle = fill
      ctx.globalAlpha = 0.8
      ctx.beginPath()
      ctx.moveTo(X(0 + dx), Y(0))
      ctx.lineTo(X(s + dx), Y(0))
      ctx.lineTo(X(s + dx), Y(h))
      ctx.closePath()
      ctx.fill()
      ctx.globalAlpha = 1
    }

    // 原平行四边形轮廓（虚线，平移过程中始终在）
    ctx.strokeStyle = ink
    ctx.globalAlpha = 0.35
    ctx.setLineDash([5, 5])
    ctx.lineWidth = 1.4
    ctx.beginPath()
    ctx.moveTo(X(0), Y(0))
    ctx.lineTo(X(b), Y(0))
    ctx.lineTo(X(b + s), Y(h))
    ctx.lineTo(X(s), Y(h))
    ctx.closePath()
    ctx.stroke()
    ctx.setLineDash([])
    ctx.globalAlpha = 1

    // 剩下的梯形
    ctx.fillStyle = grape
    ctx.globalAlpha = 0.75
    ctx.beginPath()
    ctx.moveTo(X(s), Y(0))
    ctx.lineTo(X(b), Y(0))
    ctx.lineTo(X(b + s), Y(h))
    ctx.lineTo(X(s), Y(h))
    ctx.closePath()
    ctx.fill()
    ctx.globalAlpha = 1

    tri(tx, coral)

    // 高
    ctx.strokeStyle = ink
    ctx.globalAlpha = 0.6
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.moveTo(X(s), Y(0))
    ctx.lineTo(X(s), Y(h))
    ctx.stroke()
    ctx.globalAlpha = 1
    ctx.fillStyle = ink
    ctx.font = '600 12px ui-sans-serif, system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(`高 ${h}`, X(s) - 18, Y(h / 2))
    ctx.fillText('底 6', X(b / 2), Y(0) + 20)
  }, [h, s, t])

  return (
    <div>
      <div className="rounded-2xl border border-border bg-card p-2 shadow-sm">
        <canvas ref={canvasRef} className="h-[300px] w-full select-none" aria-label="平行四边形剪拼成长方形" />
      </div>
      <div className="mt-4 space-y-3">
        <div className="flex items-center gap-3">
          <span className="w-24 shrink-0 font-mono text-sm text-text-2">高 h = {h}</span>
          <Slider value={[h]} min={2} max={4} step={1} onValueChange={([v]) => { setH(v); snd.scrub(v) }} aria-label="高" />
        </div>
        <div className="flex items-center gap-3">
          <span className="w-24 shrink-0 font-mono text-sm text-text-2">斜出 s = {s}</span>
          <Slider value={[s]} min={0} max={4} step={1} onValueChange={([v]) => { setS(v); snd.scrub(v) }} aria-label="斜出量" />
        </div>
        <div className="flex items-center gap-3">
          <span className="w-24 shrink-0 font-mono text-sm text-gw-coral">平移 {Math.round(t * 100)}%</span>
          <Slider value={[t * 100]} min={0} max={100} step={5} onValueChange={([v]) => { setT(v / 100); snd.scrub(v / 10) }} aria-label="三角形平移进度" />
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2 text-[13px]">
        {(
          [
            ['面积', `6 × ${h} = ${6 * h}（平移前后不变）`],
            ['斜边长', fmtNum(Math.sqrt(h * h + s * s))],
            ['斜出再大', '面积也只认底和高'],
          ] as const
        ).map(([k, v]) => (
          <span key={k} className="rounded-full border border-border bg-muted/50 px-3 py-1">
            <span className="text-text-3">{k}：</span>
            <span className="font-medium">{v}</span>
          </span>
        ))}
      </div>
      <p className="mt-3 text-xs text-text-3">把平移推到 100%：橙色三角形严丝合缝补到右边，平行四边形"变身"长方形。面积从来不是底×斜边。</p>
    </div>
  )
}
