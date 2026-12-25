import { useEffect, useRef, useState } from 'react'
import { Slider } from '@/components/ui/slider'
import { snd } from '@/hooks/useSound'
import { clamp, fmtNum, snap } from '@/lib/math'

const LO = -6
const HI = 6

function cssVar(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback
}

function draw(canvas: HTMLCanvasElement, k: number, px: number) {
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

  const X = (x: number) => ((x - LO) / (HI - LO)) * w
  const Y = (y: number) => h / 2 - (y / HI) * h
  const ink = cssVar('--foreground', '#37352f')
  const grape = cssVar('--gw-grape', '#5645d4')
  const coral = cssVar('--gw-coral', '#dd5b00')

  // 坐标轴
  ctx.strokeStyle = ink
  ctx.globalAlpha = 0.55
  ctx.lineWidth = 1.4
  ctx.beginPath()
  ctx.moveTo(0, Y(0))
  ctx.lineTo(w, Y(0))
  ctx.moveTo(X(0), 0)
  ctx.lineTo(X(0), h)
  ctx.stroke()
  ctx.globalAlpha = 1

  // 双曲线（分两支描，避开渐近线）
  ctx.strokeStyle = grape
  ctx.lineWidth = 2.4
  for (const branch of [-1, 1]) {
    ctx.beginPath()
    let started = false
    for (let x = branch === 1 ? 0.25 : LO; branch === 1 ? x <= HI : x <= -0.25; x += 0.06) {
      const y = k / x
      if (Math.abs(y) > HI + 1) {
        started = false
        continue
      }
      if (!started) {
        ctx.moveTo(X(x), Y(y))
        started = true
      } else {
        ctx.lineTo(X(x), Y(y))
      }
    }
    ctx.stroke()
  }

  // 动点矩形：面积恒为 |k|
  const py = k / px
  if (Math.abs(py) <= HI + 1) {
    ctx.fillStyle = coral
    ctx.globalAlpha = 0.14
    ctx.fillRect(X(0), Y(py), X(px) - X(0), Y(0) - Y(py))
    ctx.globalAlpha = 0.9
    ctx.strokeStyle = coral
    ctx.lineWidth = 1.6
    ctx.strokeRect(X(0), Y(py), X(px) - X(0), Y(0) - Y(py))
    ctx.globalAlpha = 1

    ctx.fillStyle = coral
    ctx.beginPath()
    ctx.arc(X(px), Y(py), 7, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 2.4
    ctx.stroke()

    ctx.fillStyle = ink
    ctx.font = '600 12px ui-sans-serif, system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'bottom'
    ctx.fillText(`(${fmtNum(px)}, ${fmtNum(py)})  面积 = ${fmtNum(Math.abs(px * py))}`, X(px / 2), Y(py) - 8)
  }
}

/** 反比例函数实验台：拨 k 看双曲线换象限，拖红点验证矩形面积守恒。 */
export function HyperbolaLab() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [k, setK] = useState(4)
  const [px, setPx] = useState(2)
  const [dragging, setDragging] = useState(false)

  useEffect(() => {
    if (canvasRef.current) draw(canvasRef.current, k, px)
  }, [k, px])

  useEffect(() => {
    if (!dragging) return
    const onMove = (e: PointerEvent) => {
      const canvas = canvasRef.current
      if (!canvas) return
      const rect = canvas.getBoundingClientRect()
      const raw = LO + ((e.clientX - rect.left) / rect.width) * (HI - LO)
      const next = clamp(snap(raw === 0 ? 0.5 : raw, 0.5), LO, HI)
      setPx((prev) => {
        if (prev !== next) snd.scrub(Math.abs(next) + 1)
        return next
      })
    }
    const onUp = () => setDragging(false)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
  }, [dragging])

  return (
    <div>
      <div className="rounded-2xl border border-border bg-card p-2 shadow-sm">
        <canvas
          ref={canvasRef}
          className="h-[300px] w-full cursor-grab touch-none select-none active:cursor-grabbing"
          aria-label="反比例函数双曲线"
          onPointerDown={(e) => {
            snd.pick()
            setDragging(true)
            const rect = e.currentTarget.getBoundingClientRect()
            const raw = LO + ((e.clientX - rect.left) / rect.width) * (HI - LO)
            setPx(clamp(snap(raw === 0 ? 0.5 : raw, 0.5), LO, HI))
          }}
        />
      </div>
      <div className="mt-4 flex items-center gap-4">
        <span className="shrink-0 font-mono text-sm text-text-2">k = {fmtNum(k)}</span>
        <Slider
          value={[k]}
          min={-8}
          max={8}
          step={1}
          onValueChange={([v]) => {
            const next = v === 0 ? 1 : v
            setK(next)
            snd.tick()
          }}
          aria-label="比例系数 k"
        />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-[13px]">
        {(
          [
            ['当前点', `(${fmtNum(px)}, ${fmtNum(k / px)})`],
            ['x · y', fmtNum(px * (k / px))],
            ['所在象限', k > 0 ? '第一、三象限' : '第二、四象限'],
          ] as const
        ).map(([label, v]) => (
          <span key={label} className="rounded-full border border-border bg-muted/50 px-3 py-1">
            <span className="text-text-3">{label}：</span>
            <span className="font-mono font-medium">{v}</span>
          </span>
        ))}
        <span className="rounded-full border border-dashed border-input px-3 py-1 text-text-3">
          拖红点试试：矩形面积永远 = |k|
        </span>
      </div>
    </div>
  )
}
