import { useState } from 'react'
import { snd } from '@/hooks/useSound'
import { Slider } from '@/components/ui/slider'

/** 二次根式：面积滑出正方形，边长就是 √S——数轴上落点告诉你它是不是整数。 */
export function RadicalLab() {
  const [area, setArea] = useState(12)
  const root = Math.sqrt(area)
  const isInt = Number.isInteger(root)

  // √12 = 2√3：找最大平方因子
  let k = 1
  for (let i = Math.floor(root); i >= 2; i--) if (area % (i * i) === 0) { k = i; break }
  const inner = area / (k * k)

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-[1fr_1.2fr]">
        <div className="flex items-center justify-center rounded-2xl border border-border bg-card p-4">
          <div
            className="relative flex items-center justify-center rounded-md bg-gw-grape-soft transition-[width,height] duration-300 ease-[var(--ease-gw)]"
            style={{ width: `${30 + root * 28}px`, height: `${30 + root * 28}px` }}
          >
            <div className="absolute left-1 top-1 text-[11px] text-text-3">面积 = {area}</div>
            <div className="text-center">
              <div className="font-mono text-lg font-semibold text-gw-grape">边长 = √{area}</div>
              <div className="font-mono text-xs text-text-2">≈ {root.toFixed(3)}</div>
            </div>
            <div className="absolute bottom-1 right-1 font-mono text-[10px] text-text-3">□² = {area}</div>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4">
          <div className="relative mt-6 h-px w-full bg-foreground/40">
            {Array.from({ length: 7 }, (_, i) => i).map((i) => (
              <div key={i} className="absolute top-0 flex -translate-x-1/2 flex-col items-center" style={{ left: `${(i / 6) * 100}%` }}>
                <div className="size-px w-2" />
                <span className="mt-1 font-mono text-[10px] text-text-3">{i}</span>
              </div>
            ))}
            <div
              className="absolute -top-3 size-3.5 -translate-x-1/2 rounded-full bg-gw-coral shadow-sm transition-[left] duration-300 ease-[var(--ease-gw)]"
              style={{ left: `${(root / 6) * 100}%` }}
            />
            <div
              className="absolute top-2 -translate-x-1/2 whitespace-nowrap font-mono text-xs font-semibold text-gw-coral transition-[left] duration-300"
              style={{ left: `${(root / 6) * 100}%` }}
            >
              √{area} ≈ {root.toFixed(2)}
            </div>
          </div>
          <div className="mt-12 space-y-1.5 text-sm">
            <div>
              {isInt ? (
                <>
                  √{area} = <span className="font-mono font-semibold text-gw-teal">{root}</span>，开得尽——完全平方数。
                </>
              ) : (
                <>
                  √{area} 开不尽，它是个<b>无理数</b>：小数位无限不循环，数轴上却有确定的位置（橙点）。
                </>
              )}
            </div>
            {!isInt && k > 1 && (
              <div className="font-mono text-gw-grape">
                √{area} = √({k * k} × {inner}) = {k}√{inner}
              </div>
            )}
            <div className="text-xs text-text-3">
              夹逼定位：{Math.floor(root)}² = {Math.floor(root) ** 2} &lt; {area} &lt; {Math.ceil(root) ** 2} = {Math.ceil(root)}²，所以{' '}
              {Math.floor(root)} &lt; √{area} &lt; {Math.ceil(root)}。
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-3 text-sm">
        <span className="w-28 shrink-0 font-mono text-gw-grape">面积 S = {area}</span>
        <Slider value={[area]} min={1} max={25} step={1} onValueChange={([v]) => { setArea(v); snd.scrub(v) }} aria-label="正方形面积" />
      </div>
      <p className="mt-3 text-xs text-text-3">
        √ 读作"根号"，问的是"谁平方后等于我"。它只取非负的那个答案——√9 = 3，不是 ±3（±3 是方程 x² = 9 的解）。
      </p>
    </div>
  )
}
