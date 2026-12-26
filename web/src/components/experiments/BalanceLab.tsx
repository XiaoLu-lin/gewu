import { useState } from 'react'
import { Slider } from '@/components/ui/slider'
import { snd } from '@/hooks/useSound'
import { cn } from '@/lib/utils'

type Mode = 'add' | 'mul'

const COLORS = { a: 'bg-gw-coral', b: 'bg-gw-grape', c: 'bg-gw-teal' } as const

function Bar({ parts }: { parts: { key: string; len: number; color: string }[] }) {
  return (
    <div className="flex h-9 items-stretch gap-1">
      {parts.map((p) => (
        <div
          key={p.key}
          className={cn('flex items-center justify-center rounded-md text-xs font-semibold text-white transition-all duration-300', p.color)}
          style={{ flexGrow: p.len }}
        >
          {p.len}
        </div>
      ))}
    </div>
  )
}

/** 运算律天平：a、b、c 怎么拨，上下两条总长永远一样——结合律、分配律不用白记。 */
export function BalanceLab() {
  const [a, setA] = useState(3)
  const [b, setB] = useState(5)
  const [c, setC] = useState(2)
  const [mode, setMode] = useState<Mode>('add')

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-4">
        {(
          [
            ['a', a, setA, COLORS.a],
            ['b', b, setB, COLORS.b],
            ['c', c, setC, COLORS.c],
          ] as const
        ).map(([label, v, set, dot]) => (
          <div key={label} className="flex min-w-40 flex-1 items-center gap-2 text-sm">
            <span className={cn('size-3 rounded-full', dot)} />
            <span className="w-3 font-mono font-semibold">{label}</span>
            <Slider value={[v]} min={1} max={6} step={1} onValueChange={([x]) => { set(x); snd.tick() }} aria-label={label} className="flex-1" />
            <span className="w-5 text-right font-mono">{v}</span>
          </div>
        ))}
      </div>

      <div className="inline-flex rounded-xl border border-border bg-muted/40 p-1 text-sm">
        {(
          [
            ['add', '加法结合律 (a+b)+c = a+(b+c)'],
            ['mul', '乘法分配律 a×(b+c) = a×b + a×c'],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => { setMode(k); snd.pick() }}
            className={cn(
              'cursor-pointer rounded-lg px-3 py-2.5 transition-colors sm:py-1.5',
              mode === k ? 'bg-card font-medium text-foreground shadow-sm' : 'text-text-3 hover:text-foreground',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {mode === 'add' ? (
        <div className="space-y-2 rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="font-mono text-xs text-text-3">({a} + {b}) + {c} —— 先拼 {a}+{b} 再补 {c}</div>
          <Bar parts={[{ key: 'a', len: a, color: COLORS.a }, { key: 'b', len: b, color: COLORS.b }, { key: 'c', len: c, color: COLORS.c }]} />
          <div className="border-t border-dashed border-input/60 pt-2 font-mono text-xs text-text-3">{a} + ({b} + {c}) —— 换个顺序拼</div>
          <Bar parts={[{ key: 'c2', len: c, color: COLORS.c }, { key: 'b2', len: b, color: COLORS.b }, { key: 'a2', len: a, color: COLORS.a }]} />
          <div className="pt-1 text-right font-mono text-sm font-semibold text-primary">两边总长都是 {a + b + c}</div>
          <p className="text-[13px] text-text-2">色块顺序换了、先加谁换了，条子总长纹丝不动——这就是结合律。</p>
        </div>
      ) : (
        <div className="space-y-2 rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="font-mono text-xs text-text-3">{a} × ({b} + {c}) —— {a} 组「{b} 紫 + {c} 青」</div>
          <Bar parts={Array.from({ length: a }, (_, i) => [
            { key: `b${i}`, len: b, color: COLORS.b },
            { key: `c${i}`, len: c, color: COLORS.c },
          ]).flat()} />
          <div className="border-t border-dashed border-input/60 pt-2 font-mono text-xs text-text-3">{a} × {b} + {a} × {c} —— 先把 {a} 段 {b} 拼一起，再接 {a} 段 {c}</div>
          <Bar
            parts={[
              ...Array.from({ length: a }, (_, i) => ({ key: `p${i}`, len: b, color: COLORS.b })),
              ...Array.from({ length: a }, (_, i) => ({ key: `q${i}`, len: c, color: COLORS.c })),
            ]}
          />
          <div className="pt-1 text-right font-mono text-sm font-semibold text-primary">两边总长都是 {a * (b + c)}</div>
          <p className="text-[13px] text-text-2">同样一批色块，只是重新排队：乘进去再相加，和先相加再乘，结果一样。</p>
        </div>
      )}
    </div>
  )
}
