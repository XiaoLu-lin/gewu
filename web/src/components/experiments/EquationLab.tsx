import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { snd } from '@/hooks/useSound'

/** 一元一次方程：天平两步操作（先减常数、再除系数），x 盒子上永远盖着未知。 */
export function EquationLab() {
  const [x, setX] = useState(3) // 藏着的答案
  const [a, setA] = useState(2) // 系数
  const [b, setB] = useState(1) // 常数项
  const [stage, setStage] = useState(0) // 0 原式 / 1 两边−b / 2 两边÷a

  const c = a * x + b
  const reset = () => setStage(0)

  return (
    <div>
      <div className="rounded-2xl border border-border bg-card p-4">
        {/* 天平横梁 */}
        <div className="relative mx-auto h-2 w-3/4 rounded-full bg-primary/70" />
        <div className="mx-auto h-6 w-2 rounded-b bg-primary/50" />

        <div className="mt-2 grid grid-cols-2 gap-3">
          {(
            [
              { side: '左边', items: <PanItems boxes={stage >= 2 ? 1 : a} cubes={stage === 0 ? b : 0} />, accent: false },
              { side: '右边', items: <PanItems boxes={0} cubes={stage === 0 ? c : c - b} />, accent: true },
            ] as const
          ).map(({ side, items, accent }) => (
            <div
              key={side}
              className={`rounded-xl border-2 border-dashed p-3 text-center ${accent ? 'border-gw-teal/50 bg-gw-teal-soft/30' : 'border-gw-grape/40 bg-gw-grape-soft/30'}`}
            >
              <div className="text-xs text-text-3">{side}</div>
              <div className="mt-2 flex min-h-9 flex-wrap items-center justify-center gap-1.5">{items}</div>
            </div>
          ))}
        </div>

        {/* 方程串 */}
        <div className="mt-4 text-center font-mono text-lg font-semibold">
          {stage === 0 && (
            <span>
              {a === 1 ? '' : a}x{b > 0 ? ` + ${b}` : ''} = {c}
            </span>
          )}
          {stage === 1 && (
            <span className="text-gw-grape">
              {a === 1 ? '' : a}x = {c} − {b} = {c - b}
            </span>
          )}
          {stage === 2 && (
            <span className="animate-pop text-gw-teal">
              x = {c - b} ÷ {a} = <span className="text-xl">{x}</span>
            </span>
          )}
        </div>

        <div className="mt-3 flex justify-center gap-2">
          <Button
            variant={stage === 0 ? 'gradient' : 'soft'}
            size="sm"
            disabled={stage > 0}
            onClick={() => {
              setStage(1)
              snd.tick()
            }}
          >
            两边同时 − {b}
          </Button>
          <Button
            variant={stage === 1 ? 'gradient' : 'soft'}
            size="sm"
            disabled={stage !== 1}
            onClick={() => {
              setStage(2)
              snd.ok()
            }}
          >
            两边同时 ÷ {a}
          </Button>
          <Button variant="ghost" size="sm" disabled={stage === 0} onClick={reset}>
            放回原样
          </Button>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {(
          [
            ['x（秘密值）', x, setX, 1, 6],
            ['系数 a', a, setA, 1, 4],
            ['常数 b', b, setB, 0, 8],
          ] as const
        ).map(([label, v, set, min, max]) => (
          <div key={label} className="flex items-center gap-2 text-sm">
            <span className="w-24 shrink-0 text-text-2">{label}</span>
            <Slider value={[v]} min={min} max={max} step={1} onValueChange={([y]) => { set(y); reset() }} aria-label={label} />
            <span className="w-6 text-right font-mono text-xs">{v}</span>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-text-3">
        天平原则：对左边做的任何事，右边必须做同一件——这正是"移项变号"背后的物理理由。x 被设成秘密值，先让学生解，再点「两边同时 − {b}」验证。
      </p>
    </div>
  )
}

function PanItems({ boxes, cubes }: { boxes: number; cubes: number }) {
  return (
    <>
      {Array.from({ length: boxes }, (_, i) => (
        <span key={`x${i}`} className="rounded-md bg-gw-grape px-2.5 py-1 font-mono text-sm text-white shadow-sm">
          x
        </span>
      ))}
      {Array.from({ length: Math.min(cubes, 15) }, (_, i) => (
        <span key={`c${i}`} className="size-3.5 rounded-sm bg-gw-teal/70" />
      ))}
      {cubes > 15 && <span className="text-xs text-text-3">…共 {cubes} 个</span>}
    </>
  )
}
