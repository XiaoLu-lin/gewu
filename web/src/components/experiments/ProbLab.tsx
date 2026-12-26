import { useState } from 'react'
import { snd } from '@/hooks/useSound'

/** 概率初步：骰子掷 1 次像玄学，掷 1000 次频率自己向 1/6 收敛。 */
export function ProbLab({ demo = false }: { demo?: boolean }) {
  const [counts, setCounts] = useState<number[]>([0, 0, 0, 0, 0, 0])
  const total = counts.reduce((sum, count) => sum + count, 0)

  const roll = (n: number, restart = false) => {
    const next = restart ? [0, 0, 0, 0, 0, 0] : [...counts]
    for (let i = 0; i < n; i++) next[Math.floor(Math.random() * 6)]++
    setCounts(next)
    if (n === 1) snd.pick()
    else snd.ok()
  }
  const max = Math.max(...counts, 1)

  return (
    <div>
      <div className="rounded-2xl border border-border bg-card p-4">
        {demo && (
          <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="掷骰子演示预设">
            {[20, 200, 1000].map((size) => (
              <button key={size} type="button" onClick={() => roll(size, true)}
                className="rounded-lg border border-border bg-card px-3 py-2 text-sm hover:border-primary">
                重新掷 {size} 次
              </button>
            ))}
          </div>
        )}
        <div className="flex h-40 items-stretch gap-1.5 sm:gap-3">
          {counts.map((c, i) => (
            <div key={i} className="relative flex flex-1 flex-col items-center gap-1">
              <span className="font-mono text-xs text-text-2">{total ? `${((c / total) * 100).toFixed(1)}%` : '—'}</span>
              <div className="relative flex w-full flex-1 items-end">
                <div
                  className="w-full rounded-t-lg bg-gw-grape-soft transition-[height] duration-200"
                  style={{ height: `${(c / max) * 100}%` }}
                />
                {total > 0 && (
                  <div
                    className="absolute w-full border-t-2 border-dashed border-gw-coral"
                    style={{ bottom: `${(total / 6 / max) * 100}%` }}
                    title="理论值 1/6"
                  />
                )}
              </div>
              <span className="font-mono text-sm">{i + 1}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <button onClick={() => roll(1)} className="rounded-lg border border-border bg-card px-3.5 py-2.5 text-sm hover:border-gw-grape sm:py-1.5">掷 1 次</button>
          <button onClick={() => roll(20)} className="rounded-lg border border-border bg-card px-3.5 py-2.5 text-sm hover:border-gw-grape sm:py-1.5">掷 20 次</button>
          <button onClick={() => roll(200)} className="rounded-lg border border-border bg-card px-3.5 py-2.5 text-sm hover:border-gw-grape sm:py-1.5">掷 200 次</button>
          <button onClick={() => setCounts([0, 0, 0, 0, 0, 0])} className="rounded-lg px-3 py-2.5 text-sm text-text-3 hover:text-gw-coral sm:py-1.5">
            清零
          </button>
          <span className="ml-2 text-sm text-text-3">
            已掷 <span className="font-mono font-semibold text-gw-grape">{total}</span> 次
          </span>
        </div>
      </div>
      <p className="mt-3 text-xs text-text-3">
        橙色虚线是理论值 1/6 ≈ 16.7%。掷 20 次柱子高低错落叫<b>随机波动</b>；大量重复后，各柱通常更接近虚线，这体现了
        <b>大数定律</b>——单局结果不能代表长期频率。
      </p>
    </div>
  )
}
