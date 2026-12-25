import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { snd } from '@/hooks/useSound'
import { cn } from '@/lib/utils'

/** 等底等高：圆锥杯倒 3 次正好装满圆柱——V锥 = ⅓ Sh 是倒出来的，不是背出来的。 */
export function ConeCylinderLab() {
  const [pours, setPours] = useState(0)
  const [busy, setBusy] = useState(false)
  const H = 150
  const full = pours >= 3

  const pour = () => {
    if (busy || full) return
    setBusy(true)
    snd.pick()
    window.setTimeout(() => {
      setPours((p) => p + 1)
      setBusy(false)
      if (pours + 1 === 3) snd.ok()
    }, 450)
  }

  const waterH = (pours / 3) * H

  return (
    <div>
      <div className="flex flex-wrap items-end justify-center gap-10 rounded-2xl border border-border bg-card px-6 py-8 shadow-sm">
        {/* 圆锥 */}
        <div className="flex flex-col items-center">
          <svg width="120" height={H + 30} viewBox={`0 0 120 ${H + 30}`}>
            {/* 杯内剩余水量：倒出时液面下降 */}
            <clipPath id="coneClip">
              <path d={`M 15 15 L 105 15 L 60 ${H + 10} Z`} />
            </clipPath>
            <rect
              x="0"
              y={15 + (H - 5) * (1 - (full ? 0 : (3 - pours - (busy ? 1 : 0)) / 3))}
              width="120"
              height={H}
              fill="var(--gw-grape)"
              opacity="0.35"
              clipPath="url(#coneClip)"
              className="transition-all duration-500 ease-[var(--ease-gw)]"
            />
            <path d={`M 15 15 L 105 15 L 60 ${H + 10} Z`} fill="none" stroke="var(--foreground)" strokeWidth="2.5" opacity="0.7" />
            <ellipse cx="60" cy="15" rx="45" ry="8" fill="none" stroke="var(--foreground)" strokeWidth="2" opacity="0.5" />
          </svg>
          <span className="mt-1 text-xs text-text-3">圆锥杯（底 r 高 h）</span>
          <span className={cn('mt-1 font-mono text-xs', busy && 'text-gw-grape')}>{busy ? '倾倒中…' : full ? '已倒空 3 次' : `第 ${pours + 1} 杯待倒`}</span>
        </div>

        {/* 圆柱 */}
        <div className="flex flex-col items-center">
          <svg width="120" height={H + 30} viewBox={`0 0 120 ${H + 30}`}>
            <rect
              x="22"
              y={15 + H - waterH}
              width="76"
              height={waterH}
              fill="var(--gw-coral)"
              opacity="0.45"
              className="transition-all duration-500 ease-[var(--ease-gw)]"
            />
            <rect x="22" y="15" width="76" height={H} fill="none" stroke="var(--foreground)" strokeWidth="2.5" opacity="0.7" rx="2" />
            <ellipse cx="60" cy="15" rx="38" ry="7" fill="none" stroke="var(--foreground)" strokeWidth="2" opacity="0.5" />
            {[1, 2, 3].map((i) => (
              <g key={i}>
                <line x1="22" y1={15 + H - (i / 3) * H} x2="98" y2={15 + H - (i / 3) * H} stroke="var(--foreground)" strokeWidth="1" opacity="0.25" strokeDasharray="4 3" />
                <text x="104" y={15 + H - (i / 3) * H + 4} fontSize="10" fill="var(--foreground)" opacity="0.55">{i}/3</text>
              </g>
            ))}
          </svg>
          <span className="mt-1 text-xs text-text-3">圆柱筒（同底同高）</span>
          <span className={cn('mt-1 font-mono text-xs', full && 'font-semibold text-gw-coral')}>
            已装入 {pours}/3 杯 = {Math.round((pours / 3) * 100)}%
          </span>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button variant="gradient" onClick={pour} disabled={full || busy}>
          倒一杯进去
        </Button>
        <Button variant="ghost" size="sm" onClick={() => { setPours(0); snd.click() }}>
          重新装满杯子
        </Button>
        <span className="ml-auto rounded-full border border-border bg-muted/50 px-3 py-1 text-[13px]">
          V<span className="font-mono font-semibold text-gw-grape">锥</span> = <span className="font-mono">⅓</span> × 底面积 × 高 = <span className="font-mono">{waterH > 0 ? `${pours}/3 个圆柱` : '空'}</span>
        </span>
      </div>
      <p className="mt-3 text-xs text-text-3">
        3 杯刚好装满、不多不少——所以圆锥是同底等高圆柱的三分之一。注意必须"等底等高"，否则比例不作数。
      </p>
    </div>
  )
}
