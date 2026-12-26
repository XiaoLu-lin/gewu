import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { snd } from '@/hooks/useSound'
import { cn } from '@/lib/utils'

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b)
}

type Key = 'd1' | 'n1' | 'd2' | 'n2'

/** 分数切蛋糕：两条巧克力条分别取份，下方 lcm 刻度条演示"通分 = 统一切法"。 */
export function FractionCakeLab() {
  const [d1, setD1] = useState(2)
  const [n1, setN1] = useState(1)
  const [d2, setD2] = useState(4)
  const [n2, setN2] = useState(1)

  const clamp = (key: Key, v: number) => {
    snd.tick()
    if (key === 'd1') { setD1(v); setN1((n) => Math.min(n, v)) }
    if (key === 'd2') { setD2(v); setN2((n) => Math.min(n, v)) }
    if (key === 'n1') setN1(Math.max(0, Math.min(v, d1)))
    if (key === 'n2') setN2(Math.max(0, Math.min(v, d2)))
  }

  const lcm = (d1 * d2) / gcd(d1, d2)
  const c1 = n1 * (lcm / d1)
  const c2 = n2 * (lcm / d2)
  const sum = c1 + c2
  const g = gcd(Math.max(sum, 1), lcm) || 1
  const rn = sum / g
  const rd = lcm / g

  const Row = ({ den, filled, color }: { den: number; filled: number; color: string }) => (
    <div className="flex h-9 w-full overflow-hidden rounded-lg border border-border">
      {Array.from({ length: den }).map((_, i) => (
        <div key={i} className={cn('flex-1 border-r border-background/70 last:border-r-0', i < filled ? color : 'bg-muted')} />
      ))}
    </div>
  )

  return (
    <div className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        {(
          [
            ['第一块', d1, n1, 'bg-gw-coral', 'd1', 'n1'],
            ['第二块', d2, n2, 'bg-gw-grape', 'd2', 'n2'],
          ] as const
        ).map(([label, den, num, color, dk, nk]) => (
          <div key={label} className="rounded-xl border border-border bg-card p-4">
            <div className="mb-2 flex items-center justify-between text-sm font-medium">
              {label}
              <span className="font-mono text-gw-amber">
                {num}/{den}
              </span>
            </div>
            <Row den={den} filled={num} color={color} />
            <div className="mt-3 space-y-2">
              <div className="flex items-center gap-2 text-xs text-text-3">
                每份大小
                <Slider value={[den]} min={2} max={8} step={1} onValueChange={([v]) => clamp(dk, v)} className="flex-1" aria-label={`${label}分母`} />
              </div>
              <div className="flex items-center gap-2 text-xs text-text-3">
                取几份
                <Button size="icon" variant="soft" className="size-9 sm:size-7" aria-label="少一份" onClick={() => clamp(nk, num - 1)}>
                  <Minus className="size-3.5" />
                </Button>
                <Button size="icon" variant="soft" className="size-9 sm:size-7" aria-label="多一份" onClick={() => clamp(nk, num + 1)}>
                  <Plus className="size-3.5" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-primary/30 bg-gw-grape-soft/40 p-4">
        <div className="mb-2 flex items-center justify-between text-sm font-medium">
          合起来看（统一切成 {lcm} 份）
          <span className="font-mono text-primary">
            {n1}/{d1} + {n2}/{d2} = {rn}/{rd}
          </span>
        </div>
        <div className="flex h-9 w-full overflow-hidden rounded-lg border border-border">
          {Array.from({ length: lcm }).map((_, i) => (
            <div
              key={i}
              className={cn(
                'flex-1 border-r border-background/70 last:border-r-0',
                i < c1 ? 'bg-gw-coral' : i < c1 + c2 ? 'bg-gw-grape' : 'bg-muted',
              )}
            />
          ))}
        </div>
        <p className="mt-2 text-xs leading-5 text-text-2">
          切法不同就没法直接数格子：把两条都换成每份 1/{lcm}，{n1}/{d1} 就是 {c1} 份、{n2}/{d2} 就是 {c2} 份，
          加起来 {sum} 份——这正是通分在做的事。
        </p>
      </div>
    </div>
  )
}
