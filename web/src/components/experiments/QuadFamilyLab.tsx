import { useEffect, useRef, useState } from 'react'
import { snd } from '@/hooks/useSound'
import { Slider } from '@/components/ui/slider'

function cssVar(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback
}

/** 平行四边形家族：拉倾斜角和邻边比，看它何时是矩形、菱形、正方形。 */
export function QuadFamilyLab() {
  const [skew, setSkew] = useState(40) // 0 = 直角
  const [ratio, setRatio] = useState(1.6) // 底 : 斜边
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const isRect = skew === 0
  const isRhombus = Math.abs(ratio - 1) < 0.01
  const shape = isRect && isRhombus ? '正方形' : isRect ? '矩形' : isRhombus ? '菱形' : '平行四边形'
  const shapeColor = shape === '正方形' ? 'text-gw-amber' : shape === '矩形' ? 'text-gw-teal' : shape === '菱形' ? 'text-gw-coral' : 'text-gw-grape'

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
    const teal = cssVar('--gw-teal', '#2a9d99')
    const coral = cssVar('--gw-coral', '#dd5b00')
    const base = Math.min(w * 0.34, 220)
    const side = base / ratio
    const ang = ((90 - skew) * Math.PI) / 180
    const dx = side * Math.cos(ang)
    const dy = side * Math.sin(ang)
    const ox = (w - base) / 2 - dx / 2
    const oy = (h + dy) / 2 + 20

    const A = { x: ox, y: oy }
    const B = { x: ox + base, y: oy }
    const C = { x: ox + base + dx, y: oy - dy }
    const D = { x: ox + dx, y: oy - dy }

    ctx.beginPath()
    ctx.moveTo(A.x, A.y)
    ctx.lineTo(B.x, B.y)
    ctx.lineTo(C.x, C.y)
    ctx.lineTo(D.x, D.y)
    ctx.closePath()
    ctx.fillStyle = grape
    ctx.globalAlpha = 0.14
    ctx.fill()
    ctx.globalAlpha = 1
    ctx.strokeStyle = grape
    ctx.lineWidth = 2.4
    ctx.stroke()

    // 高（虚线垂线）
    ctx.strokeStyle = ink
    ctx.globalAlpha = 0.5
    ctx.setLineDash([5, 4])
    ctx.lineWidth = 1.4
    ctx.beginPath()
    ctx.moveTo(D.x, D.y)
    ctx.lineTo(D.x, A.y)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.globalAlpha = 1

    // 对角线
    ctx.strokeStyle = teal
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.moveTo(A.x, A.y)
    ctx.lineTo(C.x, C.y)
    ctx.stroke()
    ctx.strokeStyle = coral
    ctx.beginPath()
    ctx.moveTo(B.x, B.y)
    ctx.lineTo(D.x, D.y)
    ctx.stroke()

    // 直角标记
    if (isRect) {
      ctx.strokeStyle = ink
      ctx.lineWidth = 1.4
      ctx.strokeRect(A.x, A.y - 10, 10, 10)
    }
    ctx.fillStyle = ink
    ctx.font = '12px ui-sans-serif, system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('高', D.x + 14, (D.y + A.y) / 2)
  }, [skew, ratio, isRect])

  return (
    <div>
      <div className="rounded-2xl border border-border bg-card p-2 shadow-sm">
        <canvas ref={canvasRef} className="h-[280px] w-full select-none" aria-label="平行四边形家族" />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="flex items-center gap-3 text-sm">
          <span className="w-24 shrink-0 text-text-2">倾斜 {90 - skew}°</span>
          <Slider value={[skew]} min={0} max={60} step={skew === 0 ? 10 : 1} onValueChange={([v]) => { setSkew(v === 0 && skew < 5 ? 10 : v); snd.scrub(v) }} aria-label="倾斜程度" />
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span className="w-24 shrink-0 text-text-2">底 : 斜边 = {ratio.toFixed(1)}</span>
          <Slider value={[Math.round(ratio * 10)]} min={10} max={25} step={1} onValueChange={([v]) => { setRatio(v / 10); snd.scrub(v) }} aria-label="邻边比例" />
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-sm">
        <span className={`font-semibold ${shapeColor}`}>当前身份：{shape}</span>
        <span className="rounded-full border border-border bg-muted/50 px-3 py-0.5 text-xs">
          对角线相等？{isRect ? '是 ✔' : '否 ✘'}
        </span>
        <span className="rounded-full border border-border bg-muted/50 px-3 py-0.5 text-xs">
          邻边相等？{isRhombus ? '是 ✔' : '否 ✘'}
        </span>
        <span className="rounded-full border border-border bg-muted/50 px-3 py-0.5 text-xs">对角线互相平分？永远 ✔</span>
      </div>
      <p className="mt-3 text-xs text-text-3">
        家族关系是"加条件降级入住"：平行四边形 + 一个直角 → 矩形；+ 一组邻边 → 菱形；两个都满足 → 正方形。
        正方形是最有钱的，继承了所有亲戚的性质。
      </p>
    </div>
  )
}
