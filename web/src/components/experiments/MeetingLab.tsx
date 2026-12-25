import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { snd } from '@/hooks/useSound'
import { fmtNum } from '@/lib/math'

function cssVar(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback
}

/** 相遇问题：两人从家、图书馆同时出发，速度滑杆一拨，相遇点在数轴上自己浮现。 */
export function MeetingLab() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [vA, setVA] = useState(60)
  const [vB, setVB] = useState(40)
  const [dist, setDist] = useState(600)
  const [playing, setPlaying] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const rafRef = useRef(0)

  const meetT = dist / (vA + vB)

  useEffect(() => {
    if (!playing) return
    let last = performance.now()
    const step = (now: number) => {
      const dt = (now - last) / 1000
      last = now
      setElapsed((e) => {
        const next = e + dt * 4 // 1 真实秒 = 4 题面秒
        if (next >= meetT) {
          setPlaying(false)
          snd.ok()
          return meetT
        }
        return next
      })
      rafRef.current = requestAnimationFrame(step)
    }
    rafRef.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafRef.current)
  }, [playing, meetT])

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
    const y = h * 0.55
    const x0 = w * 0.08
    const x1 = w * 0.92
    const px = (m: number) => x0 + (m / dist) * (x1 - x0)

    // 线段
    ctx.strokeStyle = ink
    ctx.globalAlpha = 0.5
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(x0, y)
    ctx.lineTo(x1, y)
    ctx.stroke()
    ctx.globalAlpha = 1
    ctx.fillStyle = ink
    ctx.font = '600 13px ui-sans-serif, system-ui, sans-serif'
    ctx.textAlign = 'left'
    ctx.fillText('🏠 家', x0 - 14, y - 26)
    ctx.textAlign = 'right'
    ctx.fillText('📚 图书馆', x1 + 14, y - 26)
    ctx.textAlign = 'center'
    ctx.fillText(`${dist} 米`, (x0 + x1) / 2, y + 34)

    // 相遇点旗标
    const mx = px(vA * meetT)
    ctx.strokeStyle = grape
    ctx.globalAlpha = 0.6
    ctx.setLineDash([4, 4])
    ctx.beginPath()
    ctx.moveTo(mx, y)
    ctx.lineTo(mx, y - 44)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.globalAlpha = 1
    if (elapsed >= meetT - 0.01) {
      ctx.fillStyle = grape
      ctx.beginPath()
      ctx.moveTo(mx, y - 44)
      ctx.lineTo(mx + 16, y - 39)
      ctx.lineTo(mx, y - 34)
      ctx.closePath()
      ctx.fill()
      ctx.textAlign = 'center'
      ctx.fillText(`相遇！${fmtNum(meetT)} 分`, mx, y - 52)
    }

    // 两个人
    const ax = px(vA * elapsed)
    const bx = px(dist - vB * elapsed)
    const runner = (x: number, color: string, emoji: string) => {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(x, y, 9, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = 2
      ctx.stroke()
      ctx.font = '16px serif'
      ctx.fillText(emoji, x, y - 16)
    }
    runner(ax, coral, '🏃')
    runner(bx, grape, '🚲')
  }, [vA, vB, dist, elapsed, meetT])

  return (
    <div>
      <div className="rounded-2xl border border-border bg-card p-2 shadow-sm">
        <canvas ref={canvasRef} className="h-[260px] w-full select-none" aria-label="相遇问题线段图" />
      </div>
      <div className="mt-4 space-y-3">
        <div className="flex items-center gap-3">
          <span className="w-28 shrink-0 font-mono text-sm text-gw-coral">小明 {vA} 米/分</span>
          <Slider value={[vA]} min={20} max={120} step={10} onValueChange={([v]) => { setVA(v); setPlaying(false); setElapsed(0) }} aria-label="小明的速度" />
        </div>
        <div className="flex items-center gap-3">
          <span className="w-28 shrink-0 font-mono text-sm text-gw-grape">小红 {vB} 米/分</span>
          <Slider value={[vB]} min={20} max={120} step={10} onValueChange={([v]) => { setVB(v); setPlaying(false); setElapsed(0) }} aria-label="小红的速度" />
        </div>
        <div className="flex items-center gap-3">
          <span className="w-28 shrink-0 font-mono text-sm text-text-2">相距 {dist} 米</span>
          <Slider value={[dist]} min={200} max={1000} step={100} onValueChange={([v]) => { setDist(v); setPlaying(false); setElapsed(0) }} aria-label="两地距离" />
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button
          variant={playing ? 'soft' : 'gradient'}
          onClick={() => {
            if (elapsed >= meetT) setElapsed(0)
            setPlaying((p) => !p)
            snd.click()
          }}
        >
          {playing ? '暂停' : elapsed > 0 ? '继续' : '同时出发！'}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => { setPlaying(false); setElapsed(0); snd.click() }}
        >
          回到起点
        </Button>
        <span className="ml-auto rounded-full border border-border bg-muted/50 px-3 py-1 text-[13px]">
          预测相遇时间：{dist} ÷ ({vA} + {vB}) = <span className="font-mono font-semibold text-gw-grape">{fmtNum(meetT)} 分</span>
        </span>
      </div>
      <p className="mt-3 text-xs text-text-3">先让学生喊出答案再按出发键——两人每分共走 (v甲 + v乙)，把路程"合吃掉"。</p>
    </div>
  )
}
