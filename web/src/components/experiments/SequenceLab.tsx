import { useState } from 'react'
import { snd } from '@/hooks/useSound'
import { Slider } from '@/components/ui/slider'
import { cn } from '@/lib/utils'

/** 等差数列楼梯：条形图长成楼梯，倒扣一份拼成矩形——高斯求和 S = n(a₁+aₙ)/2 看得见。 */
export function SequenceLab() {
  const [a1, setA1] = useState(2)
  const [d, setD] = useState(3)
  const [n, setN] = useState(8)

  const terms = Array.from({ length: n }, (_, i) => a1 + i * d)
  const an = terms[terms.length - 1]
  const sum = (n * (a1 + an)) / 2
  const maxV = Math.max(...terms, 1) + Math.max(...terms, 1)

  return (
    <div>
      <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
        <div className="flex h-56 items-end gap-1.5">
          {terms.map((t, i) => (
            <div key={i} className="flex flex-1 flex-col justify-end" style={{ height: '100%' }}>
              {/* 倒扣的一份（灰）叠在正放的一份（紫）上，凑成等高矩形 */}
              <div
                className="w-full rounded-t-sm bg-gw-grape/25 transition-all duration-300"
                style={{ height: `${(terms[n - 1 - i] / maxV) * 100}%` }}
                title={`倒序第 ${i + 1} 项 = ${terms[n - 1 - i]}`}
              />
              <div
                className="w-full bg-gw-grape transition-all duration-300"
                style={{ height: `${(t / maxV) * 100}%` }}
                title={`第 ${i + 1} 项 = ${t}`}
              >
                <span className="block px-0.5 text-center text-[10px] leading-4 text-white">{t}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-1 flex gap-1.5">
          {terms.map((_, i) => (
            <span key={i} className="flex-1 text-center text-[10px] text-text-3">i={i + 1}</span>
          ))}
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {(
          [
            ['首项 a₁', a1, setA1, 1, 5, 1],
            ['公差 d', d, setD, 0, 5, 1],
            ['项数 n', n, setN, 3, 12, 1],
          ] as const
        ).map(([label, v, set, min, max, step]) => (
          <div key={label} className="flex items-center gap-3 text-sm">
            <span className="w-16 shrink-0 text-text-2">{label}</span>
            <Slider value={[v]} min={min} max={max} step={step} onValueChange={([x]) => { set(x); snd.scrub(Math.abs(x)) }} aria-label={label} className="flex-1" />
            <span className="w-5 text-right font-mono">{v}</span>
          </div>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap gap-2 text-[13px]">
        <span className={cn('rounded-full border border-border bg-muted/50 px-3 py-1')}>
          末项 a<span className="font-mono">n</span> = {a1} + ({n}−1)×{d} = <span className="font-mono font-semibold">{an}</span>
        </span>
        <span className="rounded-full border border-border bg-muted/50 px-3 py-1">
          每一列「正放 + 倒扣」都等于 a₁ + a<span className="font-mono">n</span> = <span className="font-mono font-semibold">{a1 + an}</span>
        </span>
        <span className="rounded-full border border-primary/40 bg-gw-grape-soft/60 px-3 py-1">
          S<span className="font-mono">n</span> = {n} × {a1 + an} ÷ 2 = <span className="font-mono font-bold text-gw-grape">{sum}</span>
        </span>
      </div>
      <p className="mt-3 text-xs text-text-3">
        紫色是正的楼梯，浅紫是倒过来扣上的楼梯——两列手拉高矮互补，n 列拼成一个 n × (a₁+a<span className="font-mono">n</span>) 的大矩形，取一半就是总和。
      </p>
    </div>
  )
}
