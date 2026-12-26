import { useState } from 'react'
import { snd } from '@/hooks/useSound'
import { Slider } from '@/components/ui/slider'

type Mode = 'mul' | 'div' | 'pow'

const TABS: { key: Mode; label: string; law: string }[] = [
  { key: 'mul', label: '同底数幂相乘', law: 'aᵐ · aⁿ = aᵐ⁺ⁿ' },
  { key: 'div', label: '同底数幂相除', law: 'aᵐ ÷ aⁿ = aᵐ⁻ⁿ' },
  { key: 'pow', label: '幂的乘方', law: '(aᵐ)ⁿ = aᵐⁿ' },
]

const SUP = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹']
const sup = (x: number) =>
  String(x)
    .split('')
    .map((d) => (d === '-' ? '⁻' : SUP[Number(d)] ?? d))
    .join('')

/** 幂的运算：把 aᵐ 画成一串 a，指数加减乘除就是数珠子。 */
export function ExpLawLab() {
  const [mode, setMode] = useState<Mode>('mul')
  const [m, setM] = useState(3)
  const [n, setN] = useState(2)

  const exp = mode === 'mul' ? m + n : mode === 'div' ? m - n : m * n
  const num = 2 ** Math.max(exp, 0)
  const active = TABS.find((t) => t.key === mode)!

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => { setMode(t.key); snd.pick() }}
            className={`rounded-full border px-3.5 py-2.5 text-[13px] transition-colors sm:py-1.5 ${
              mode === t.key ? 'border-primary bg-primary text-white' : 'border-border bg-card text-text-2 hover:border-primary/40'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-2xl border border-border bg-card p-4">
        <div className="flex flex-wrap items-center gap-1.5 font-mono text-sm">
          {Array.from({ length: m }, (_, i) => (
            <span key={`a${i}`} className="rounded-md bg-gw-grape-soft px-2 py-1 text-gw-grape">
              a
            </span>
          ))}
          {mode === 'mul' &&
            Array.from({ length: n }, (_, i) => (
              <span key={`b${i}`} className="rounded-md bg-gw-teal-soft px-2 py-1 text-gw-teal">
                a
              </span>
            ))}
          {mode === 'div' &&
            Array.from({ length: n }, (_, i) => (
              <span key={`b${i}`} className="rounded-md bg-gw-coral-soft px-2 py-1 text-gw-coral line-through">
                a
              </span>
            ))}
          {mode === 'pow' && (
            <span className="ml-1 rounded-md border border-dashed border-gw-teal/60 px-2 py-1 text-gw-teal">共重复 {n} 组</span>
          )}
          <span className="ml-2 text-text-3">=</span>
          <span className="text-base font-semibold">
            a{sup(exp)}
            {exp < 0 ? '（= 1 / a' + sup(-exp) + '）' : ''}
          </span>
        </div>
        <div className="mt-3 text-sm text-text-2">
          拿 2 试试：2{sup(m)} {mode === 'mul' ? '×' : mode === 'div' ? '÷' : '^'} 2{sup(n)} ={' '}
          <span className="font-mono font-semibold text-gw-amber">{exp < 0 ? `1/${2 ** -exp}` : num}</span>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="flex items-center gap-3 text-sm">
          <span className="w-16 shrink-0 font-mono text-gw-grape">m = {m}</span>
          <Slider value={[m]} min={1} max={6} step={1} onValueChange={([v]) => { setM(v); snd.scrub(v) }} aria-label="指数 m" />
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span className="w-16 shrink-0 font-mono text-gw-teal">n = {n}</span>
          <Slider value={[n]} min={1} max={mode === 'div' ? 6 : mode === 'pow' ? 3 : 4} step={1} onValueChange={([v]) => { setN(v); snd.scrub(v) }} aria-label="指数 n" />
        </div>
      </div>

      <p className="mt-3 text-xs text-text-3">
        <span className="font-mono text-gw-grape">{active.law}</span> —— 指数只是"a 的个数"，同底数才谈得上加减；
        底数不同（2³ × 3²）时两串珠子根本接不起来。
      </p>
    </div>
  )
}
