import { useState } from 'react'
import { snd } from '@/hooks/useSound'

const NAMES = ['1 号', '2 号', '3 号', '4 号', '5 号', '6 号']
const INIT = [8, 9, 7, 8, 9, 7]

/** 数据的分析：六杯奶茶打分，平均、中位、众数随你改分实时跳动。 */
export function DataLab() {
  const [scores, setScores] = useState<number[]>(INIT)

  const sorted = [...scores].sort((a, b) => a - b)
  const mean = scores.reduce((s, v) => s + v, 0) / scores.length
  const mid = sorted.length % 2 ? sorted[(sorted.length - 1) / 2] : (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
  const count = new Map<number, number>()
  for (const s of scores) count.set(s, (count.get(s) ?? 0) + 1)
  let mode = scores[0]
  let modeN = 0
  for (const [v, c] of count) if (c > modeN || (c === modeN && v < mode)) { mode = v; modeN = c }
  const allOnce = Math.max(...count.values()) === 1

  const bump = (i: number, d: number) => {
    setScores((prev) => prev.map((v, j) => (j === i ? Math.min(10, Math.max(0, v + d)) : v)))
    snd.tick()
  }

  return (
    <div>
      <div className="rounded-2xl border border-border bg-card p-4">
        <div className="flex h-48 items-end gap-1.5 min-[390px]:gap-3 sm:h-40 sm:gap-5">
          {scores.map((v, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-1">
              <span className="font-mono text-xs text-text-2">{v}</span>
              <div className="flex w-full flex-1 items-end">
                <div
                  className={`w-full rounded-t-lg transition-[height] duration-300 ease-[var(--ease-gw)] ${v <= 2 ? 'bg-gw-coral' : 'bg-gw-grape-soft'}`}
                  style={{ height: `${(v / 10) * 100}%` }}
                />
              </div>
              <span className="text-[11px] text-text-3">{NAMES[i]}</span>
              <div className="flex flex-col gap-1 sm:flex-row">
                <button onClick={() => bump(i, -1)} className="size-7 rounded border border-border text-xs leading-none text-text-2 hover:border-gw-coral hover:text-gw-coral min-[390px]:size-9 sm:size-5" aria-label={`${NAMES[i]} 减 1`}>
                  −
                </button>
                <button onClick={() => bump(i, 1)} className="size-7 rounded border border-border text-xs leading-none text-text-2 hover:border-gw-grape hover:text-gw-grape min-[390px]:size-9 sm:size-5" aria-label={`${NAMES[i]} 加 1`}>
                  +
                </button>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap justify-center gap-2 text-[13px]">
          <span className="rounded-full border border-border bg-muted/50 px-3 py-1">
            平均数 <span className="font-mono font-semibold text-gw-grape">{mean.toFixed(2)}</span>
          </span>
          <span className="rounded-full border border-border bg-muted/50 px-3 py-1">
            中位数 <span className="font-mono font-semibold text-gw-teal">{mid}</span>
          </span>
          <span className="rounded-full border border-border bg-muted/50 px-3 py-1">
            众数 <span className="font-mono font-semibold text-gw-amber">{allOnce ? '没有（各出现一次）' : mode}</span>
          </span>
          <button
            onClick={() => {
              setScores([8, 9, 7, 8, 9, 0])
              snd.scrub(0)
            }}
            className="rounded-full border border-gw-coral/40 px-3 py-2.5 text-gw-coral hover:bg-gw-coral-soft/60 sm:py-1"
          >
            混进一个差评：6 号变 0 分
          </button>
          <button onClick={() => setScores(INIT)} className="rounded-full border border-border px-3 py-2.5 text-text-3 hover:border-primary/40 sm:py-1">
            复原
          </button>
        </div>
      </div>
      <p className="mt-3 text-xs text-text-3">
        点「差评」看：平均分从 8 掉到 6.83（一杯害全线），中位数却几乎不动——平均数怕极端值，中位数稳，
        这就是为什么打分比赛常"去掉最高最低再平均"。众数问的是"最多人选几分"。
      </p>
    </div>
  )
}
