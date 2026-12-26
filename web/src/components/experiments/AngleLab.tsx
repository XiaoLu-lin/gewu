import { useEffect, useRef, useState } from 'react'
import { snd } from '@/hooks/useSound'

const SET_SQUARES = [30, 45, 60, 90]

/** 一副三角板拼角：选两块叠在一起，加或减，看能量出哪些度数。 */
export function AngleLab() {
  const [alpha, setAlpha] = useState(45)
  const [beta, setBeta] = useState(30)
  const [op, setOp] = useState<'add' | 'sub'>('add')

  const total = op === 'add' ? alpha + beta : Math.abs(alpha - beta)
  const canvasRef = useDraw(alpha, beta, op)

  return (
    <div>
      <div className="rounded-2xl border border-border bg-card p-2 shadow-sm">
        <canvas ref={canvasRef} className="h-[280px] w-full select-none" aria-label="三角板拼角" />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
        {([['红色板', alpha, setAlpha, 'bg-gw-coral'], ['蓝色板', beta, setBeta, 'bg-gw-grape']] as const).map(([label, v, set, color]) => (
          <div key={label} className="flex items-center gap-2">
            <span className="text-sm text-text-2">{label}</span>
            {SET_SQUARES.map((deg) => (
              <button
                key={deg}
                onClick={() => {
                  set(deg)
                  snd.pick()
                }}
                className={`min-h-9 rounded-lg border px-2.5 py-2 font-mono text-xs transition-colors sm:min-h-0 sm:py-1 ${
                  v === deg ? `border-transparent ${color} text-white` : 'border-border bg-card text-text-2 hover:border-primary/40'
                }`}
              >
                {deg}°
              </button>
            ))}
          </div>
        ))}
        <div className="flex rounded-lg border border-border p-0.5">
          {(
            [
              ['add', '拼加'],
              ['sub', '做差'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              onClick={() => {
                setOp(key)
                snd.click()
              }}
              className={`min-h-9 rounded-md px-3 py-2 text-xs transition-colors sm:min-h-0 sm:py-1 ${op === key ? 'bg-primary text-white' : 'text-text-2'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-3 text-center font-mono text-lg font-semibold">
        {op === 'add' ? (
          <span>
            {alpha}° + {beta}° = <span className="text-gw-amber">{total}°</span>
          </span>
        ) : (
          <span>
            {Math.max(alpha, beta)}° − {Math.min(alpha, beta)}° = <span className="text-gw-amber">{total}°</span>
          </span>
        )}
      </div>
      <p className="mt-2 text-xs text-text-3">
        一副三角板能直接拼出：15°、30°、45°、60°、75°、90°、105°、120°、135°、150°、180°——全是 15° 的倍数。
        考试问"用三角板能画出 25° 吗"，答案是不能。
      </p>
    </div>
  )
}

function cssVar(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback
}

function useDraw(alpha: number, beta: number, op: 'add' | 'sub') {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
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
    const coral = cssVar('--gw-coral', '#dd5b00')
    const grape = cssVar('--gw-grape', '#5645d4')
    const cx = w * 0.16
    const cy = h * 0.82
    const R = Math.min(w * 0.7, h * 0.75)
    // 数学角：从水平向右逆时针；canvas 的 y 向下，所以取负
    const ray = (deg: number, r: number) => {
      const rad = (deg * Math.PI) / 180
      return { x: cx + r * Math.cos(rad), y: cy - r * Math.sin(rad) }
    }
    const wedge = (from: number, to: number, color: string, alphaFill: number) => {
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.arc(cx, cy, R * 0.55, -(from * Math.PI) / 180, -(to * Math.PI) / 180, to > from)
      ctx.closePath()
      ctx.globalAlpha = alphaFill
      ctx.fillStyle = color
      ctx.fill()
      ctx.globalAlpha = 1
    }
    const line = (deg: number, color: string, width: number) => {
      const p = ray(deg, R)
      ctx.strokeStyle = color
      ctx.lineWidth = width
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.lineTo(p.x, p.y)
      ctx.stroke()
    }
    const arcLabel = (from: number, to: number, label: string, color: string, r: number) => {
      const mid = (from + to) / 2
      const p = ray(mid, r)
      ctx.strokeStyle = color
      ctx.lineWidth = 1.6
      ctx.beginPath()
      ctx.arc(cx, cy, r, -(Math.max(from, to) * Math.PI) / 180, -(Math.min(from, to) * Math.PI) / 180)
      ctx.stroke()
      ctx.fillStyle = color
      ctx.font = '600 12px ui-sans-serif, system-ui, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(label, p.x, p.y)
    }

    // 基准边
    line(0, ink, 2)
    line(180, ink, 1.2)
    ctx.globalAlpha = 0.35
    ctx.strokeStyle = ink
    for (let d = 15; d < 180; d += 15) line(d, ink, 0.5)
    ctx.globalAlpha = 1

    if (op === 'add') {
      wedge(0, alpha, grape, 0.18)
      wedge(alpha, alpha + beta, coral, 0.18)
      line(alpha, grape, 2.4)
      line(alpha + beta, coral, 2.4)
      arcLabel(0, alpha, `${alpha}°`, grape, R * 0.62)
      arcLabel(alpha, alpha + beta, `${beta}°`, coral, R * 0.72)
      arcLabel(0, alpha + beta, `${alpha + beta}°`, cssVar('--gw-amber', '#0075de'), R * 0.4)
    } else {
      const big = Math.max(alpha, beta)
      const small = Math.min(alpha, beta)
      wedge(small, big, coral, 0.16)
      line(big, grape, 2.4)
      line(small, ink, 2)
      arcLabel(0, big, `${big}°`, grape, R * 0.6)
      arcLabel(0, small, `${small}°`, cssVar('--gw-teal', '#2a9d99'), R * 0.75)
      arcLabel(small, big, `差 ${big - small}°`, cssVar('--gw-amber', '#0075de'), R * 0.45)
    }

    // 顶点
    ctx.fillStyle = ink
    ctx.beginPath()
    ctx.arc(cx, cy, 4, 0, Math.PI * 2)
    ctx.fill()
  }, [alpha, beta, op])
  return ref
}
