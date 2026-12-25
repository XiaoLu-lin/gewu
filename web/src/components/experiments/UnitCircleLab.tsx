import { useEffect, useRef, useState } from 'react'
import { Slider } from '@/components/ui/slider'
import { Button } from '@/components/ui/button'
import { snd } from '@/hooks/useSound'
import { fmtNum } from '@/lib/math'

function cssVar(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback
}

function draw(canvas: HTMLCanvasElement, deg: number) {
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
  const teal = cssVar('--gw-teal', '#2a9d99')

  const r = Math.min(w * 0.28, h * 0.4)
  const cx = w * 0.32
  const cy = h / 2
  const rad = (deg * Math.PI) / 180
  const px = cx + r * Math.cos(rad)
  const py = cy - r * Math.sin(rad)

  // 轴
  ctx.strokeStyle = ink
  ctx.globalAlpha = 0.4
  ctx.lineWidth = 1.2
  ctx.beginPath()
  ctx.moveTo(cx - r - 16, cy)
  ctx.lineTo(cx + r + 16, cy)
  ctx.moveTo(cx, cy - r - 16)
  ctx.lineTo(cx, cy + r + 16)
  ctx.stroke()
  ctx.globalAlpha = 1

  // 单位圆
  ctx.strokeStyle = grape
  ctx.globalAlpha = 0.6
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.stroke()
  ctx.globalAlpha = 1

  // 角度扇形
  ctx.strokeStyle = teal
  ctx.lineWidth = 1.6
  ctx.beginPath()
  ctx.arc(cx, cy, r * 0.32, 0, -rad, rad > 0)
  ctx.stroke()

  // 终边
  ctx.strokeStyle = ink
  ctx.globalAlpha = 0.7
  ctx.lineWidth = 1.6
  ctx.beginPath()
  ctx.moveTo(cx, cy)
  ctx.lineTo(px, py)
  ctx.stroke()
  ctx.globalAlpha = 1

  // cos 投影（水平，葡萄色）+ sin 投影（竖直，珊瑚色）
  ctx.lineWidth = 3
  ctx.strokeStyle = grape
  ctx.beginPath()
  ctx.moveTo(cx, cy)
  ctx.lineTo(px, cy)
  ctx.stroke()
  ctx.strokeStyle = coral
  ctx.beginPath()
  ctx.moveTo(px, cy)
  ctx.lineTo(px, py)
  ctx.stroke()

  // 交点
  ctx.fillStyle = ink
  ctx.beginPath()
  ctx.arc(px, py, 6, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#fff'
  ctx.lineWidth = 2.2
  ctx.stroke()

  // 右侧 sin 曲线：θ 从 0..360，纵坐标 = sin
  const gx0 = cx + r + 40
  const gw = w - gx0 - 20
  if (gw > 40) {
    const gy = (v: number) => cy - v * r
    const gxs = (d: number) => gx0 + (d / 360) * gw
    ctx.strokeStyle = ink
    ctx.globalAlpha = 0.35
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.moveTo(gx0, cy)
    ctx.lineTo(gx0 + gw, cy)
    ctx.stroke()
    ctx.globalAlpha = 1

    // 已描出的 sin 轨迹（0..deg）
    ctx.strokeStyle = coral
    ctx.lineWidth = 2.2
    ctx.beginPath()
    for (let d = 0; d <= deg; d += 3) {
      const y = gy(Math.sin((d * Math.PI) / 180))
      if (d === 0) ctx.moveTo(gxs(d), y)
      else ctx.lineTo(gxs(d), y)
    }
    ctx.stroke()

    // 投影连线：从圆上点到曲线
    ctx.strokeStyle = teal
    ctx.setLineDash([4, 4])
    ctx.globalAlpha = 0.7
    ctx.beginPath()
    ctx.moveTo(px, py)
    ctx.lineTo(gxs(deg), gy(Math.sin(rad)))
    ctx.stroke()
    ctx.setLineDash([])
    ctx.globalAlpha = 1

    ctx.fillStyle = coral
    ctx.beginPath()
    ctx.arc(gxs(deg), gy(Math.sin(rad)), 5, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = ink
    ctx.font = '600 12px ui-sans-serif, system-ui, sans-serif'
    ctx.textAlign = 'left'
    ctx.textBaseline = 'top'
    ctx.fillText('y = sin θ', gx0 + 4, cy - r - 14)
  }
}

/** 单位圆实验台：拨动角度，看终边交点、sin/cos 投影与右侧正弦曲线同步生长。 */
export function UnitCircleLab() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [deg, setDeg] = useState(45)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (canvasRef.current) draw(canvasRef.current, deg)
  }, [deg])

  useEffect(() => {
    if (!playing) return
    let raf = 0
    let last = performance.now()
    const step = (now: number) => {
      const dt = now - last
      last = now
      setDeg((d) => (d + dt * 0.08) % 360)
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [playing])

  const rad = (deg * Math.PI) / 180
  const sin = Math.sin(rad)
  const cos = Math.cos(rad)
  const quadrant = deg === 0 ? 'x 轴正半轴' : deg === 90 ? 'y 轴正半轴' : deg === 180 ? 'x 轴负半轴' : deg === 270 ? 'y 轴负半轴' : sin >= 0 && cos >= 0 ? '第一象限' : sin >= 0 && cos < 0 ? '第二象限' : sin < 0 && cos < 0 ? '第三象限' : '第四象限'

  return (
    <div>
      <div className="rounded-2xl border border-border bg-card p-2 shadow-sm">
        <canvas ref={canvasRef} className="h-[300px] w-full touch-none select-none" aria-label="单位圆与正弦曲线" />
      </div>
      <div className="mt-4 flex items-center gap-3">
        <Button size="sm" variant={playing ? 'soft' : 'gradient'} onClick={() => { setPlaying((p) => !p); snd.pick() }}>
          {playing ? '暂停' : '播放'}
        </Button>
        <span className="w-14 shrink-0 font-mono text-sm text-text-2">{fmtNum(deg)}°</span>
        <Slider
          value={[deg]}
          min={0}
          max={360}
          step={1}
          onValueChange={([v]) => {
            setPlaying(false)
            setDeg(v)
            snd.scrub(v / 60 + 1)
          }}
          aria-label="角度 θ"
        />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-[13px]">
        {(
          [
            ['θ 位置', quadrant],
            ['sin θ（珊瑚竖边）', fmtNum(sin)],
            ['cos θ（葡萄横边）', fmtNum(cos)],
            ['sin²+cos²', fmtNum(sin * sin + cos * cos)],
          ] as const
        ).map(([label, v]) => (
          <span key={label} className="rounded-full border border-border bg-muted/50 px-3 py-1">
            <span className="text-text-3">{label}：</span>
            <span className="font-mono font-medium">{v}</span>
          </span>
        ))}
      </div>
    </div>
  )
}
