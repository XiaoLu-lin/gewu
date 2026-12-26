import { useEffect, useRef, useState } from 'react'
import { snd } from '@/hooks/useSound'
import { Slider } from '@/components/ui/slider'
import { fmtNum } from '@/lib/math'

function cssVar(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback
}

/** 圆面积推演：n 等分后扇形相间拼合，越拼越接近长方形——长 πr、宽 r。 */
export function CircleAreaLab() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [n, setN] = useState(16)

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
    const ink = cssVar('--foreground', '#37352f')
    const r = Math.min(w * 0.17, h * 0.36)
    const cx = w * 0.2
    const cy = h * 0.52

    // 左：n 等分的圆
    for (let k = 0; k < n; k++) {
      const a0 = (k / n) * Math.PI * 2 - Math.PI / 2
      const a1 = ((k + 1) / n) * Math.PI * 2 - Math.PI / 2
      ctx.fillStyle = k % 2 === 0 ? grape : coral
      ctx.globalAlpha = 0.85
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.arc(cx, cy, r, a0, a1)
      ctx.closePath()
      ctx.fill()
    }
    ctx.globalAlpha = 1

    // 右：扇形尖朝上/下相间拼合，宽 πr、高 r
    const baseY = cy + r / 2
    const topY = cy - r / 2
    const bandW = Math.PI * r
    const x0 = w * 0.42
    const hw = r * Math.sin(Math.PI / n)
    for (let k = 0; k < n; k++) {
      const xk = x0 + ((k + 0.5) / n) * bandW
      const up = k % 2 === 0
      ctx.fillStyle = k % 2 === 0 ? grape : coral
      ctx.globalAlpha = 0.85
      ctx.beginPath()
      if (up) {
        ctx.moveTo(xk, topY)
        ctx.lineTo(xk - hw, baseY)
        ctx.quadraticCurveTo(xk, baseY + r * (1 - Math.cos(Math.PI / n)) * 1.2, xk + hw, baseY)
      } else {
        ctx.moveTo(xk, baseY)
        ctx.lineTo(xk - hw, topY)
        ctx.quadraticCurveTo(xk, topY - r * (1 - Math.cos(Math.PI / n)) * 1.2, xk + hw, topY)
      }
      ctx.closePath()
      ctx.fill()
    }
    ctx.globalAlpha = 1

    // 标注
    ctx.strokeStyle = ink
    ctx.globalAlpha = 0.5
    ctx.lineWidth = 1
    ctx.setLineDash([4, 4])
    ctx.beginPath()
    ctx.moveTo(x0, baseY + 14)
    ctx.lineTo(x0 + bandW, baseY + 14)
    ctx.moveTo(x0 + bandW + 16, topY)
    ctx.lineTo(x0 + bandW + 16, baseY)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.globalAlpha = 1
    ctx.fillStyle = ink
    ctx.font = '600 12px ui-sans-serif, system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('长 ≈ 圆周长的一半 = πr', x0 + bandW / 2, baseY + 30)
    ctx.save()
    ctx.translate(x0 + bandW + 26, cy)
    ctx.textAlign = 'center'
    ctx.fillText('宽 = r', 0, 0)
    ctx.restore()
  }, [n])

  return (
    <div>
      <div className="rounded-2xl border border-border bg-card p-2 shadow-sm">
        <canvas ref={canvasRef} className="h-[300px] w-full select-none" aria-label="圆切拼成长方形" />
      </div>
      <div className="mt-4 flex items-center gap-3">
        <span className="w-24 shrink-0 font-mono text-sm text-text-2">{n} 等分</span>
        <Slider value={[n]} min={4} max={64} step={4} onValueChange={([v]) => { setN(v); snd.scrub(v) }} aria-label="等分份数" />
      </div>
      <div className="mt-3 flex flex-wrap gap-2 text-[13px]">
        {(
          [
            ['拼合图形面积', '和圆一样，一点没多没少'],
            ['拼合图形长', `≈ πr = ${fmtNum(Math.PI)}`],
            ['拼合图形宽', '= r = 1'],
            ['所以圆面积', 'S = πr × r = πr²'],
          ] as const
        ).map(([k, v]) => (
          <span key={k} className="rounded-full border border-border bg-muted/50 px-3 py-1">
            <span className="text-text-3">{k}：</span>
            <span className="font-medium">{v}</span>
          </span>
        ))}
      </div>
      <p className="mt-3 text-xs text-text-3">把滑杆推到 64：锯齿几乎磨平，长方形呼之欲出——这就是"化曲为直"。</p>
    </div>
  )
}
