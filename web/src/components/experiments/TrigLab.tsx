import { useEffect, useRef, useState } from 'react'
import { snd } from '@/hooks/useSound'
import { Slider } from '@/components/ui/slider'
import { fmtNum } from '@/lib/math'

function cssVar(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback
}

/** 锐角三角函数：滑梯高 3 米不变，坡度角一滑，水平占地、坡长、tan 实时变。 */
export function TrigLab() {
  const [deg, setDeg] = useState(35)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const H = 3 // 米
  const rad = (deg * Math.PI) / 180
  const ground = H / Math.tan(rad)
  const slope = H / Math.sin(rad)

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
    const teal = cssVar('--gw-teal', '#2a9d99')
    const maxG = 8
    const unit = Math.min((w * 0.8) / maxG, (h * 0.6) / H)
    const ox = w * 0.12
    const oy = h * 0.86

    // 地面
    ctx.strokeStyle = ink
    ctx.globalAlpha = 0.5
    ctx.lineWidth = 1.4
    ctx.beginPath()
    ctx.moveTo(ox - 10, oy)
    ctx.lineTo(w - 12, oy)
    ctx.stroke()
    ctx.globalAlpha = 0.3
    ctx.font = '10px ui-sans-serif, system-ui, sans-serif'
    ctx.fillStyle = ink
    ctx.textAlign = 'center'
    for (let g = 0; g <= maxG; g++) ctx.fillText(String(g), ox + g * unit, oy + 14)
    ctx.globalAlpha = 1

    const top = { x: ox, y: oy - H * unit }
    const foot = { x: ox + ground * unit, y: oy }

    // 滑梯坡面
    ctx.strokeStyle = coral
    ctx.lineWidth = 5
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(top.x, top.y)
    ctx.lineTo(foot.x, foot.y)
    ctx.stroke()
    ctx.lineCap = 'butt'

    // 铅直高
    ctx.strokeStyle = grape
    ctx.lineWidth = 2.4
    ctx.beginPath()
    ctx.moveTo(ox, oy)
    ctx.lineTo(top.x, top.y)
    ctx.stroke()

    // 水平地面段
    ctx.strokeStyle = teal
    ctx.lineWidth = 2.4
    ctx.beginPath()
    ctx.moveTo(ox, oy)
    ctx.lineTo(foot.x, foot.y)
    ctx.stroke()

    // 角度弧
    ctx.strokeStyle = ink
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.arc(foot.x, foot.y, 34, Math.PI, Math.PI + rad, false)
    ctx.stroke()
    ctx.fillStyle = ink
    ctx.font = '600 13px ui-sans-serif, system-ui, sans-serif'
    ctx.textAlign = 'right'
    ctx.fillText(`${deg}°`, foot.x - 8, foot.y - 10)

    // 直角标
    ctx.strokeStyle = ink
    ctx.lineWidth = 1.2
    ctx.strokeRect(ox, oy - 10, 10, 10)

    // 标签
    ctx.textAlign = 'center'
    ctx.fillStyle = grape
    ctx.fillText('高 = 3 米（不变）', ox + 4, oy - H * unit - 10)
    ctx.fillStyle = teal
    ctx.fillText(`水平 ${fmtNum(ground)} 米`, (ox + foot.x) / 2, foot.y - 8)
    ctx.fillStyle = coral
    ctx.save()
    ctx.translate((top.x + foot.x) / 2 + 24, (top.y + foot.y) / 2 - 10)
    ctx.rotate(-rad)
    ctx.fillText(`坡长 ${fmtNum(slope)} 米`, 0, -8)
    ctx.restore()
  }, [deg, ground, slope])

  return (
    <div>
      <div className="rounded-2xl border border-border bg-card p-2 shadow-sm">
        <canvas ref={canvasRef} className="h-[280px] w-full select-none" aria-label="滑梯三角函数" />
      </div>
      <div className="mt-4 flex items-center gap-3 text-sm">
        <span className="w-28 shrink-0 font-mono text-gw-coral">坡角 α = {deg}°</span>
        <Slider value={[deg]} min={15} max={75} step={1} onValueChange={([v]) => { setDeg(v); snd.scrub(v) }} aria-label="坡角" />
      </div>
      <div className="mt-3 grid gap-2 text-center font-mono text-[13px] sm:grid-cols-3">
        <span className="rounded-xl border border-border bg-muted/50 px-3 py-2">
          sin α = 高/坡长 = <b className="text-gw-grape">{fmtNum(Math.sin(rad))}</b>
        </span>
        <span className="rounded-xl border border-border bg-muted/50 px-3 py-2">
          cos α = 水平/坡长 = <b className="text-gw-teal">{fmtNum(Math.cos(rad))}</b>
        </span>
        <span className="rounded-xl border border-border bg-muted/50 px-3 py-2">
          tan α = 高/水平 = <b className="text-gw-coral">{fmtNum(Math.tan(rad))}</b>
        </span>
      </div>
      <p className="mt-3 text-xs text-text-3">
        三个比只跟角度有关：把滑梯整体放大缩小，三边同比例变、比值一动不动——这就是"锐角三角函数是角的函数"。
        tan 大 = 又陡又占地小；工程师说的坡度 i = 1:1.5 就是 tan α。
      </p>
    </div>
  )
}
