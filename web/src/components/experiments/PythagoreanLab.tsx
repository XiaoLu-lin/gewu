import { useEffect, useRef, useState } from 'react'
import { snd } from '@/hooks/useSound'
import { Slider } from '@/components/ui/slider'
import { fmtNum } from '@/lib/math'

function cssVar(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback
}

/** 赵爽弦图：同一个 (a+b)² 大框、同一副四个直角三角形，两种拼法中间空出 c² 或 a²+b²。 */
export function PythagoreanLab() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [a, setA] = useState(3)
  const [b, setB] = useState(4)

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
    const S = a + b
    const unit = Math.min((w * 0.4) / S, (h - 70) / S)

    type P = [number, number]
    const draw = (ox: number, title: string, tris: P[][], holes: { rect: [number, number, number, number]; label: string; at: P }[]) => {
      ctx.fillStyle = ink
      ctx.globalAlpha = 0.75
      ctx.font = `600 ${Math.max(12, unit * 0.85)}px ui-sans-serif, system-ui, sans-serif`
      ctx.textAlign = 'center'
      ctx.fillText(title, ox + (S / 2) * unit, 24)
      ctx.globalAlpha = 1

      tris.forEach((tri, i) => {
        ctx.fillStyle = i % 2 === 0 ? coral : grape
        ctx.globalAlpha = 0.8
        ctx.beginPath()
        tri.forEach(([x, y], j) => {
          const X = ox + x * unit
          const Y = 40 + y * unit
          if (j === 0) ctx.moveTo(X, Y)
          else ctx.lineTo(X, Y)
        })
        ctx.closePath()
        ctx.fill()
        ctx.globalAlpha = 1
        ctx.strokeStyle = '#fff'
        ctx.lineWidth = 1.5
        ctx.stroke()
      })

      holes.forEach((hl) => {
        ctx.fillStyle = teal
        ctx.globalAlpha = 0.28
        ctx.fillRect(ox + hl.rect[0] * unit, 40 + hl.rect[1] * unit, hl.rect[2] * unit, hl.rect[3] * unit)
        ctx.globalAlpha = 1
        ctx.strokeStyle = ink
        ctx.globalAlpha = 0.45
        ctx.strokeRect(ox + hl.rect[0] * unit, 40 + hl.rect[1] * unit, hl.rect[2] * unit, hl.rect[3] * unit)
        ctx.globalAlpha = 1
        ctx.fillStyle = ink
        ctx.font = `700 ${Math.max(13, unit * 1.05)}px ui-sans-serif, system-ui, sans-serif`
        ctx.fillText(hl.label, ox + hl.at[0] * unit, 40 + hl.at[1] * unit + 5)
      })

      // 大框
      ctx.strokeStyle = ink
      ctx.globalAlpha = 0.55
      ctx.lineWidth = 1.6
      ctx.strokeRect(ox, 40, S * unit, S * unit)
      ctx.globalAlpha = 1
    }

    // 斜放：四个三角形各占一角，斜边围出中间的 c²
    draw(
      w * 0.05,
      '拼法一：斜边围出 c²',
      [
        [[0, 0], [b, 0], [0, a]],
        [[b, 0], [S, 0], [S, b]],
        [[S, b], [S, S], [a, S]],
        [[a, S], [0, S], [0, a]],
      ],
      [],
    )
    // 中间斜正方形单独描出来（不是轴对齐矩形，holes 画不了）
    {
      const ox = w * 0.05
      ctx.fillStyle = teal
      ctx.globalAlpha = 0.28
      ctx.beginPath()
      ;([[b, 0], [S, b], [a, S], [0, a]] as P[]).forEach(([x, y], j) => {
        const X = ox + x * unit
        const Y = 40 + y * unit
        if (j === 0) ctx.moveTo(X, Y)
        else ctx.lineTo(X, Y)
      })
      ctx.closePath()
      ctx.fill()
      ctx.globalAlpha = 1
      ctx.fillStyle = ink
      ctx.font = `700 ${Math.max(14, unit * 1.15)}px ui-sans-serif, system-ui, sans-serif`
      ctx.textAlign = 'center'
      ctx.fillText('c²', ox + (S / 2) * unit, 40 + (S / 2) * unit + 6)
    }

    // 挪动：两个三角形拼成左上 a×b 矩形、右下 a×b 矩形，空出 a² 与 b²
    draw(
      w * 0.05 + (S * unit + w * 0.1),
      '拼法二：空出 a² + b²',
      [
        [[0, 0], [a, 0], [a, b]],
        [[0, 0], [a, b], [0, b]],
        [[a, b], [S, b], [S, S]],
        [[a, b], [S, S], [a, S]],
      ],
      [
        { rect: [a, 0, b, b], label: 'b²', at: [a + b / 2, b / 2] },
        { rect: [0, b, a, a], label: 'a²', at: [a / 2, b + a / 2] },
      ],
    )

    ctx.fillStyle = ink
    ctx.globalAlpha = 0.6
    ctx.font = '12px ui-sans-serif, system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('外框一样大、三角形同一副：剩下的空腔面积必须相等 → a² + b² = c²', w / 2, h - 10)
    ctx.globalAlpha = 1
  }, [a, b])

  const c = Math.sqrt(a * a + b * b)
  return (
    <div>
      <div className="rounded-2xl border border-border bg-card p-2 shadow-sm">
        <canvas ref={canvasRef} className="h-[330px] w-full select-none" aria-label="赵爽弦图" />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="flex items-center gap-3">
          <span className="w-16 shrink-0 font-mono text-sm text-gw-coral">a = {a}</span>
          <Slider value={[a]} min={2} max={5} step={1} onValueChange={([v]) => { setA(v); snd.scrub(v) }} aria-label="直角边 a" />
        </div>
        <div className="flex items-center gap-3">
          <span className="w-16 shrink-0 font-mono text-sm text-gw-grape">b = {b}</span>
          <Slider value={[b]} min={2} max={5} step={1} onValueChange={([v]) => { setB(v); snd.scrub(v) }} aria-label="直角边 b" />
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2 text-[13px]">
        {(
          [
            ['a² + b²', String(a * a + b * b)],
            ['c²', fmtNum(c * c)],
            ['斜边 c', fmtNum(c)],
          ] as const
        ).map(([k2, v]) => (
          <span key={k2} className="rounded-full border border-border bg-muted/50 px-3 py-1 font-mono">
            <span className="text-text-3">{k2} = </span>
            {v}
          </span>
        ))}
      </div>
      <p className="mt-3 text-xs text-text-3">把 a、b 拨成别的数试试：拼法一中间那块斜的 c²，和拼法二两个正的 a²、b²，永远一样大。</p>
    </div>
  )
}
