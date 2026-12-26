import { useEffect, useRef, useState } from 'react'
import { Slider } from '@/components/ui/slider'
import { snd } from '@/hooks/useSound'

type Shape = 'sq' | 'diff'

function cssVar(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback
}

/** 乘法公式面积模型：(a+b)² 拆成两块正方形加两块长方形；a²−b² 剪拼成长方形。 */
export function MultFormulaLab() {
  const [shape, setShape] = useState<Shape>('sq')
  const [a, setA] = useState(4)
  const [b, setB] = useState(2)
  const canvasRef = useRef<HTMLCanvasElement>(null)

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
    const unit = Math.min((w * 0.42) / (a + b), (h * 0.82) / Math.max(a + b, a))
    const box = (x: number, y: number, ww: number, hh: number, color: string, label: string) => {
      ctx.fillStyle = color
      ctx.globalAlpha = 0.22
      ctx.fillRect(x, y, ww, hh)
      ctx.globalAlpha = 1
      ctx.strokeStyle = color
      ctx.lineWidth = 1.6
      ctx.strokeRect(x, y, ww, hh)
      if (ww > 34 && hh > 22) {
        ctx.fillStyle = color
        ctx.font = '600 12px ui-sans-serif, system-ui, sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText(label, x + ww / 2, y + hh / 2 + 4)
      }
    }

    const ox = w * 0.08
    const oy = h * 0.1
    if (shape === 'sq') {
      const A = a * unit
      const B = b * unit
      box(ox, oy, A, A, grape, `a² = ${a * a}`)
      box(ox + A, oy + A, B, B, teal, `b² = ${b * b}`)
      box(ox + A, oy, B, A, coral, `ab = ${a * b}`)
      box(ox, oy + A, A, B, coral, `ab = ${a * b}`)
      ctx.fillStyle = ink
      ctx.font = '12px ui-sans-serif, system-ui, sans-serif'
      ctx.textAlign = 'left'
      ctx.fillText(`边长 a + b = ${a + b}`, ox, oy + (a + b) * unit + 18)
    } else {
      const A = a * unit
      const B = b * unit
      box(ox, oy, A, A, grape, `a² = ${a * a}`)
      // 挖去右下角 b²
      ctx.fillStyle = cssVar('--background', '#fff')
      ctx.fillRect(ox + A - B, oy + A - B, B, B)
      ctx.strokeStyle = coral
      ctx.lineWidth = 2
      ctx.setLineDash([5, 4])
      ctx.strokeRect(ox + A - B, oy + A - B, B, B)
      ctx.setLineDash([])
      ctx.fillStyle = coral
      ctx.font = '600 12px ui-sans-serif, system-ui, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(`挖掉 b² = ${b * b}`, ox + A - B / 2, oy + A - B / 2 + 4)
      // 右侧拼出 (a+b)(a−b) 长方形：a×(a−b) 主块 + b×(a−b) 补块
      const rx = ox + A + w * 0.06
      box(rx, oy + B, A, A - B, grape, `a·(a−b)`)
      box(rx + A, oy + B, B, A - B, teal, `b·(a−b)`)
      ctx.fillStyle = ink
      ctx.font = '12px ui-sans-serif, system-ui, sans-serif'
      ctx.textAlign = 'left'
      ctx.fillText(`剪拼后：长 a + b = ${a + b}，宽 a − b = ${a - b}`, rx, oy + A + 18)
    }
  }, [shape, a, b])

  return (
    <div>
      <div className="flex gap-2">
        {(
          [
            ['sq', '和的平方 (a+b)²'],
            ['diff', '平方差 a²−b²'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => {
              setShape(key)
              snd.click()
            }}
            className={`rounded-full border px-3.5 py-2.5 text-[13px] transition-colors sm:py-1.5 ${
              shape === key ? 'border-primary bg-primary text-white' : 'border-border bg-card text-text-2 hover:border-primary/40'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="mt-4 rounded-2xl border border-border bg-card p-2 shadow-sm">
        <canvas ref={canvasRef} className="h-[280px] w-full select-none" aria-label="乘法公式面积模型" />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {(
          [
            ['a', a, setA, 2, 6],
            ['b', b, setB, 1, Math.min(4, a - 1)],
          ] as const
        ).map(([label, v, set, min, max]) => (
          <div key={label} className="flex items-center gap-3 text-sm">
            <span className="w-10 shrink-0 font-mono text-gw-grape">{label} = {v}</span>
            <Slider value={[v]} min={min} max={Math.max(min, max)} step={1} onValueChange={([x]) => set(x)} aria-label={label} />
          </div>
        ))}
      </div>
      <div className="mt-3 text-center font-mono text-sm leading-7">
        {shape === 'sq' ? (
          <>
            (a + b)² = <span className="text-gw-grape">a²</span> + 2·<span className="text-gw-coral">ab</span> +{' '}
            <span className="text-gw-teal">b²</span> = {a * a} + {2 * a * b} + {b * b} = <b>{(a + b) ** 2}</b>
          </>
        ) : (
          <>
            a² − b² = <span className="text-gw-grape">a²</span> − <span className="text-gw-coral">b²</span> ={' '}
            <span className="text-gw-grape">(a + b)(a − b)</span> = {a * a} − {b * b} = <b>{a * a - b * b}</b>
          </>
        )}
      </div>
      <p className="mt-3 text-xs text-text-3">
        四块面积加起来 = 大正方形整体；平方差把缺口剪下来拼成长方形——公式不是背的，是面积自己算出来的。
      </p>
    </div>
  )
}
