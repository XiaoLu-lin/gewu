import { useEffect, useRef, useState } from 'react'
import { snd } from '@/hooks/useSound'
import { Slider } from '@/components/ui/slider'
import { fmtNum } from '@/lib/math'

function cssVar(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback
}

/** 一次函数 y = kx + b：拨 k 看倾斜、拨 b 看升降，与 x 轴交点随参数滑动。 */
export function LinearLab() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [raw, setRaw] = useState(1)
  const [b, setB] = useState(1)
  const k = raw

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
    const unit = Math.min(w / 12.5, h / 9)
    const cx = w / 2
    const cy = h / 2
    const X = (x: number) => cx + x * unit
    const Y = (y: number) => cy - y * unit

    ctx.strokeStyle = ink
    ctx.globalAlpha = 0.45
    ctx.lineWidth = 1.3
    ctx.beginPath()
    ctx.moveTo(X(-6.2), Y(0))
    ctx.lineTo(X(6.2), Y(0))
    ctx.moveTo(X(0), Y(-4.5))
    ctx.lineTo(X(0), Y(4.5))
    ctx.stroke()
    ctx.globalAlpha = 1
    ctx.fillStyle = ink
    ctx.globalAlpha = 0.6
    ctx.font = '600 12px ui-sans-serif, system-ui, sans-serif'
    ctx.textAlign = 'left'
    ctx.fillText('x', X(5.9), Y(0) - 8)
    ctx.fillText('y', X(0) + 8, Y(4.2))
    ctx.globalAlpha = 1

    // 直线
    ctx.strokeStyle = grape
    ctx.lineWidth = 2.6
    ctx.beginPath()
    ctx.moveTo(X(-6.2), Y(k * -6.2 + b))
    ctx.lineTo(X(6.2), Y(k * 6.2 + b))
    ctx.stroke()

    // 坡度直角三角形
    if (Math.abs(k) >= 0.25) {
      ctx.strokeStyle = ink
      ctx.globalAlpha = 0.55
      ctx.setLineDash([4, 4])
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.moveTo(X(1), Y(k + b))
      ctx.lineTo(X(1), Y(b))
      ctx.lineTo(X(0), Y(b))
      ctx.stroke()
      ctx.setLineDash([])
      ctx.globalAlpha = 1
      ctx.fillText('1', X(0.5) - 4, Y(b) + 15)
      ctx.textAlign = 'left'
      ctx.fillText(`k=${fmtNum(k)}`, X(1.15), (Y(k + b) + Y(b)) / 2)
    }

    // 两个关键点
    const dot = (x: number, y: number, color: string, label: string) => {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(X(x), Y(y), 6, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = 2
      ctx.stroke()
      ctx.fillStyle = ink
      ctx.textAlign = 'center'
      ctx.fillText(label, X(x), Y(y) - 12)
    }
    dot(0, b, grape, `(0, ${fmtNum(b)})`)
    if (Math.abs(k) > 0.01) dot(-b / k, 0, coral, `(${fmtNum(-b / k)}, 0)`)
  }, [k, b])

  return (
    <div>
      <div className="rounded-2xl border border-border bg-card p-2 shadow-sm">
        <canvas ref={canvasRef} className="h-[300px] w-full select-none" aria-label="一次函数图像" />
      </div>
      <div className="mt-4 space-y-3">
        <div className="flex items-center gap-3">
          <span className="w-24 shrink-0 font-mono text-sm text-gw-grape">k = {fmtNum(k)}</span>
          <Slider
            value={[raw]}
            min={-3}
            max={3}
            step={0.5}
            onValueChange={([v]) => { setRaw(v); snd.scrub(Math.abs(v)) }}
            aria-label="斜率 k"
          />
        </div>
        <div className="flex items-center gap-3">
          <span className="w-24 shrink-0 font-mono text-sm text-gw-coral">b = {fmtNum(b)}</span>
          <Slider value={[b]} min={-4} max={4} step={0.5} onValueChange={([v]) => { setB(v); snd.scrub(Math.abs(v)) }} aria-label="截距 b" />
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2 text-[13px]">
        {(
          [
            ['y 轴交点', `(0, ${fmtNum(b)}) —— b 决定出发点`],
            ['x 轴交点', Math.abs(k) < 0.01 ? '不存在（水平线）' : `(${fmtNum(-b / k)}, 0)`],
            ['增减性', k > 0 ? 'k > 0：从左到右一路上坡' : k < 0 ? 'k < 0：从左到右一路下坡' : 'k = 0：不升不降的水平线'],
          ] as const
        ).map(([key, v]) => (
          <span key={key} className="rounded-full border border-border bg-muted/50 px-3 py-1">
            <span className="text-text-3">{key}：</span>
            <span className="font-medium">{v}</span>
          </span>
        ))}
      </div>
    </div>
  )
}
