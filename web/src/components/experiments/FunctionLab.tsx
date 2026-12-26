import { useEffect, useMemo, useRef, useState } from 'react'
import { Slider } from '@/components/ui/slider'
import { snd } from '@/hooks/useSound'
import { clamp, fmtFormula, fmtNum, vertexOf } from '@/lib/math'

/** 画布可视范围，与坐标映射共用。 */
const VIEW = { x0: -5, x1: 5, y0: -6, y1: 10 }

function cssVar(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback
}

function draw(canvas: HTMLCanvasElement, a: number, b: number, c: number) {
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

  const X = (x: number) => ((x - VIEW.x0) / (VIEW.x1 - VIEW.x0)) * w
  const Y = (y: number) => h - ((y - VIEW.y0) / (VIEW.y1 - VIEW.y0)) * h

  const grid = 'rgba(33, 31, 43, 0.07)'
  const ink = cssVar('--foreground', '#211f2b')
  const grape = cssVar('--primary', '#6c5ce7')
  const coral = cssVar('--gw-coral', '#ff6b5b')
  const teal = cssVar('--gw-teal', '#12b5a5')

  // 网格
  ctx.strokeStyle = grid
  ctx.lineWidth = 1
  for (let gx = Math.ceil(VIEW.x0); gx <= VIEW.x1; gx++) {
    ctx.beginPath()
    ctx.moveTo(X(gx), 0)
    ctx.lineTo(X(gx), h)
    ctx.stroke()
  }
  for (let gy = Math.ceil(VIEW.y0); gy <= VIEW.y1; gy++) {
    ctx.beginPath()
    ctx.moveTo(0, Y(gy))
    ctx.lineTo(w, Y(gy))
    ctx.stroke()
  }

  // 坐标轴 + 刻度数字
  ctx.strokeStyle = ink
  ctx.globalAlpha = 0.4
  ctx.lineWidth = 1.4
  ctx.beginPath()
  ctx.moveTo(0, Y(0))
  ctx.lineTo(w, Y(0))
  ctx.moveTo(X(0), 0)
  ctx.lineTo(X(0), h)
  ctx.stroke()
  ctx.globalAlpha = 0.55
  ctx.fillStyle = ink
  ctx.font = '11px ui-sans-serif, system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  for (let gx = Math.ceil(VIEW.x0); gx <= VIEW.x1; gx++) {
    if (gx === 0) continue
    ctx.fillText(String(gx), clamp(X(gx), 10, w - 10), Y(0) + 5)
  }
  ctx.textAlign = 'right'
  ctx.textBaseline = 'middle'
  for (let gy = Math.ceil(VIEW.y0); gy <= VIEW.y1; gy += 2) {
    if (gy === 0) continue
    ctx.fillText(String(gy), X(0) - 6, clamp(Y(gy), 10, h - 10))
  }
  ctx.globalAlpha = 1

  // 曲线
  ctx.strokeStyle = grape
  ctx.lineWidth = 2.6
  ctx.lineJoin = 'round'
  ctx.beginPath()
  const steps = 240
  for (let i = 0; i <= steps; i++) {
    const x = VIEW.x0 + ((VIEW.x1 - VIEW.x0) * i) / steps
    const y = a * x * x + b * x + c
    if (i === 0) ctx.moveTo(X(x), Y(y))
    else ctx.lineTo(X(x), Y(y))
  }
  ctx.stroke()

  // 对称轴 + 顶点 + y 轴截距
  const v = vertexOf(a, b, c)
  if (v) {
    ctx.strokeStyle = coral
    ctx.globalAlpha = 0.5
    ctx.setLineDash([5, 5])
    ctx.lineWidth = 1.4
    ctx.beginPath()
    ctx.moveTo(X(v.x), 0)
    ctx.lineTo(X(v.x), h)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.globalAlpha = 1

    ctx.fillStyle = coral
    ctx.beginPath()
    ctx.arc(X(v.x), Y(v.y), 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 2
    ctx.stroke()
  }
  ctx.fillStyle = teal
  ctx.beginPath()
  ctx.arc(X(0), Y(c), 4, 0, Math.PI * 2)
  ctx.fill()
}

/** 二次函数实验台：拨 a/b/c 三根滑杆，实时看抛物线形变。 */
export function FunctionLab({ demo = false }: { demo?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [a, setA] = useState(1)
  const [b, setB] = useState(-2)
  const [c, setC] = useState(-1)

  useEffect(() => {
    if (canvasRef.current) draw(canvasRef.current, a, b, c)
  }, [a, b, c])

  const formula = useMemo(() => fmtFormula(a, b, c), [a, b, c])
  const vertex = useMemo(() => vertexOf(a, b, c), [a, b, c])
  const delta = b * b - 4 * a * c
  const rootNote =
    Math.abs(a) < 1e-6
      ? 'a = 0，退化成直线'
      : delta > 1e-6
        ? '与 x 轴两个交点'
        : delta < -1e-6
          ? '与 x 轴没有交点'
          : '与 x 轴恰一个切点'

  const scrub = (v: number, lo: number, hi: number) =>
    snd.scrub(Math.round(((v - lo) / (hi - lo)) * 12))

  return (
    <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
      <div className="overflow-hidden rounded-2xl border border-border bg-card p-2 shadow-sm">
        <canvas ref={canvasRef} className="h-[320px] w-full" aria-label="二次函数图像" />
      </div>

      <div className="flex flex-col gap-5">
        {demo && (
          <div className="flex flex-wrap gap-2" aria-label="抛物线演示预设" role="group">
            {([
              ['两个交点', -1],
              ['一个切点', 0],
              ['没有交点', 1],
            ] as const).map(([label, intercept]) => (
              <button
                type="button"
                key={label}
                aria-pressed={a === 1 && b === 0 && c === intercept}
                className="rounded-lg border border-border bg-card px-3 py-2 text-sm aria-pressed:border-primary aria-pressed:text-primary"
                onClick={() => { setA(1); setB(0); setC(intercept); snd.click() }}
              >
                {label}
              </button>
            ))}
          </div>
        )}
        <div
          key={formula}
          className="animate-bump rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-center font-display text-lg font-semibold text-primary"
        >
          {formula}
        </div>

        {(
          [
            ['a', a, setA, -2, 2, '开口方向与胖瘦'],
            ['b', b, setB, -4, 4, '左右推移对称轴'],
            ['c', c, setC, -4, 4, '上下平移曲线'],
          ] as const
        ).map(([sym, value, setValue, min, max, hint]) => (
          <label key={sym} className="block">
            <div className="mb-1 flex items-baseline justify-between">
              <span className="font-display text-base font-semibold italic">{sym}</span>
              <span className="text-xs text-text-3">{hint}</span>
            </div>
            <Slider
              min={min}
              max={max}
              step={0.1}
              value={[value]}
              onValueChange={([v]) => {
                setValue(v)
                scrub(v, min, max)
              }}
              aria-label={`参数 ${sym}`}
            />
            <div className="mt-0.5 text-right font-mono text-xs text-text-3">{fmtNum(value)}</div>
          </label>
        ))}

        <div className="grid grid-cols-2 gap-2 text-[13px]">
          {(
            [
              ['开口', Math.abs(a) < 1e-6 ? '—' : a > 0 ? '向上 ⌣' : '向下 ⌢'],
              ['顶点', vertex ? `(${fmtNum(vertex.x)}, ${fmtNum(vertex.y)})` : '—'],
              ['对称轴', vertex ? `x = ${fmtNum(vertex.x)}` : '—'],
              ['判别式 Δ', Math.abs(a) < 1e-6 ? '—' : `${fmtNum(delta)} · ${rootNote}`],
            ] as const
          ).map(([k, v]) => (
            <div key={k} className="rounded-lg border border-border bg-muted/40 px-3 py-2">
              <div className="text-[11px] text-text-3">{k}</div>
              <div className="mt-0.5 font-medium">{v}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
