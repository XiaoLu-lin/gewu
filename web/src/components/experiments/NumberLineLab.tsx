import { useEffect, useRef, useState } from 'react'
import { fireConfetti } from '@/components/Confetti'
import { snd } from '@/hooks/useSound'
import { clamp, fmtNum, snap } from '@/lib/math'

const LO = -4
const HI = 4

function cssVar(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback
}

function draw(canvas: HTMLCanvasElement, value: number, target: number | null, done: boolean) {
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
  const mid = h / 2 + 14

  const ink = cssVar('--foreground', '#211f2b')
  const coral = cssVar('--gw-coral', '#ff6b5b')
  const teal = cssVar('--gw-teal', '#12b5a5')

  // 主线 + 箭头
  ctx.strokeStyle = ink
  ctx.globalAlpha = 0.6
  ctx.lineWidth = 1.6
  ctx.beginPath()
  ctx.moveTo(8, mid)
  ctx.lineTo(w - 14, mid)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(w - 14, mid)
  ctx.lineTo(w - 22, mid - 5)
  ctx.moveTo(w - 14, mid)
  ctx.lineTo(w - 22, mid + 5)
  ctx.stroke()
  ctx.globalAlpha = 1

  // 刻度
  ctx.font = '11px ui-sans-serif, system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  for (let t = LO; t <= HI; t++) {
    ctx.strokeStyle = ink
    ctx.globalAlpha = t === 0 ? 0.9 : 0.55
    ctx.lineWidth = t === 0 ? 2 : 1.4
    ctx.beginPath()
    ctx.moveTo(X(t), mid - (t === 0 ? 8 : 5))
    ctx.lineTo(X(t), mid + (t === 0 ? 8 : 5))
    ctx.stroke()
    ctx.globalAlpha = 0.65
    ctx.fillStyle = ink
    ctx.fillText(t === 0 ? '0' : String(t), clamp(X(t), 10, w - 10), mid + 12)
  }
  for (let t = LO + 0.5; t < HI; t += 1) {
    ctx.globalAlpha = 0.3
    ctx.beginPath()
    ctx.moveTo(X(t), mid - 3)
    ctx.lineTo(X(t), mid + 3)
    ctx.stroke()
  }
  ctx.globalAlpha = 1

  // 任务旗标
  if (target !== null && !done) {
    ctx.strokeStyle = teal
    ctx.setLineDash([4, 4])
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.moveTo(X(target), mid - 34)
    ctx.lineTo(X(target), mid - 6)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.fillStyle = teal
    ctx.beginPath()
    ctx.moveTo(X(target), mid - 34)
    ctx.lineTo(X(target) + 12, mid - 30)
    ctx.lineTo(X(target), mid - 26)
    ctx.closePath()
    ctx.fill()
    ctx.font = '600 11px ui-sans-serif, system-ui, sans-serif'
    ctx.textAlign = 'left'
    ctx.textBaseline = 'bottom'
    ctx.fillText(`任务 ${target}`, X(target) + 15, mid - 26)
  }

  // 绝对值绳：原点到动点的弧
  if (Math.abs(value) > 1e-6) {
    ctx.strokeStyle = coral
    ctx.globalAlpha = 0.85
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(X(0), mid)
    ctx.quadraticCurveTo(X(value / 2), mid - 46, X(value), mid)
    ctx.stroke()
    ctx.globalAlpha = 1
    ctx.fillStyle = coral
    ctx.font = '600 12px ui-sans-serif, system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'bottom'
    ctx.fillText(`|x| = ${fmtNum(Math.abs(value))}`, X(value / 2), mid - 46)
  }

  // 动点
  ctx.fillStyle = coral
  ctx.beginPath()
  ctx.arc(X(value), mid, 8, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#fff'
  ctx.lineWidth = 2.6
  ctx.stroke()
}

interface NumberLineLabProps {
  /** 挑战目标：拖到该值并松手会触发彩带。不传则自由探索。 */
  target?: number | null
}

/** 可拖拽数轴：小红点在 −4…4 间滑动，绳子实时读出绝对值。 */
export function NumberLineLab({ target = null }: NumberLineLabProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [value, setValue] = useState(1.5)
  const [dragging, setDragging] = useState(false)
  const [done, setDone] = useState(false)
  const valueRef = useRef(value)
  valueRef.current = value
  const doneRef = useRef(done)
  doneRef.current = done

  useEffect(() => {
    if (canvasRef.current) draw(canvasRef.current, value, target, done)
  }, [value, target, done])

  useEffect(() => {
    if (!dragging) return
    const fromX = (clientX: number) => {
      const canvas = canvasRef.current
      if (!canvas) return
      const rect = canvas.getBoundingClientRect()
      const raw = LO + ((clientX - rect.left) / rect.width) * (HI - LO)
      const next = clamp(snap(raw, 0.5), LO, HI)
      setValue((prev) => {
        if (Math.abs(prev - next) > 1e-6) snd.scrub(Math.abs(next) + 1)
        return next
      })
    }
    const onMove = (e: PointerEvent) => fromX(e.clientX)
    const onUp = () => {
      setDragging(false)
      if (target !== null && !doneRef.current && Math.abs(valueRef.current - target) < 1e-6) {
        setDone(true)
        snd.done()
        fireConfetti()
      } else if (target === null || doneRef.current) {
        snd.tick()
      } else {
        snd.pick()
      }
    }
    // 用 window 级监听而非 setPointerCapture：指针移出画布也能继续拖与正确收尾
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
  }, [dragging, target])

  return (
    <div>
      <div className="rounded-2xl border border-border bg-card p-2 shadow-sm">
        <canvas
          ref={canvasRef}
          className="h-[180px] w-full cursor-grab touch-none select-none active:cursor-grabbing"
          aria-label="可拖拽数轴"
          onPointerDown={(e) => {
            snd.pick()
            setDragging(true)
            const rect = e.currentTarget.getBoundingClientRect()
            const next = clamp(snap(LO + ((e.clientX - rect.left) / rect.width) * (HI - LO), 0.5), LO, HI)
            setValue(next)
          }}
        />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-[13px]">
        {(
          [
            ['当前值 x', fmtNum(value)],
            ['|x| 距离原点', fmtNum(Math.abs(value))],
            ['在原点', value === 0 ? '就是原点' : value > 0 ? '右侧' : '左侧'],
          ] as const
        ).map(([k, v]) => (
          <span key={k} className="rounded-full border border-border bg-muted/50 px-3 py-1">
            <span className="text-text-3">{k}：</span>
            <span className="font-mono font-medium">{v}</span>
          </span>
        ))}
        {target !== null && (
          <span
            className={
              done
                ? 'rounded-full border border-success/40 bg-success/10 px-3 py-1 font-medium text-success'
                : 'rounded-full border border-dashed border-input px-3 py-1 text-text-3'
            }
          >
            {done ? '🎉 任务达成' : `任务：把红点拖到 ${target}`}
          </span>
        )}
      </div>
    </div>
  )
}
