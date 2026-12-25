import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { snd } from '@/hooks/useSound'
import { cn } from '@/lib/utils'

// 坐标：x 左右(0左/1右)、y 层(0下/1上)、z 深(0前/1后)
const idx = (x: number, y: number, z: number) => y * 4 + z * 2 + x

const PRESETS: { name: string; cells: number[] }[] = [
  { name: 'L 塔', cells: [idx(0, 0, 0), idx(0, 1, 0), idx(1, 1, 0)] },
  { name: '楼梯', cells: [idx(0, 0, 0), idx(1, 0, 0), idx(1, 0, 1), idx(1, 1, 1)] },
]

function ViewGrid({ title, cells }: { title: string; cells: boolean[] }) {
  return (
    <div>
      <div className="mb-1.5 text-center text-xs text-text-3">{title}</div>
      <div className="grid grid-cols-2 gap-1 rounded-xl border border-border bg-muted/30 p-2">
        {/* 网格自上而下：上层→下层、后排→前排，与眼睛看到的方向一致 */}
        {[1, 0].map((row) =>
          [0, 1].map((col) => (
            <div
              key={`${row}-${col}`}
              className={cn(
                'flex aspect-square items-center justify-center rounded-md border text-[10px] font-medium transition-colors',
                cells[row * 2 + col] ? 'border-gw-grape bg-gw-grape-soft text-gw-grape' : 'border-border bg-background text-text-3/40',
              )}
            >
              {cells[row * 2 + col] ? '■' : '·'}
            </div>
          )),
        )}
      </div>
    </div>
  )
}

/** 观察物体：搭立方体积木，正面/上面/左面三视图实时投影。 */
export function ThreeViewLab() {
  const [on, setOn] = useState<boolean[]>(() => {
    const a = Array.from({ length: 8 }, () => false)
    for (const c of PRESETS[0].cells) a[c] = true
    return a
  })

  const toggle = (i: number) => {
    snd.pick()
    setOn((prev) => prev.map((v, k) => (k === i ? !v : v)))
  }

  // 投影：正面看 (x, 层y)；上面看 (x, 深z)；左面看 (z, 层y)
  const front = [1, 0].flatMap((y) => [0, 1].map((x) => on[idx(x, y, 0)] || on[idx(x, y, 1)]))
  const top = [1, 0].flatMap((z) => [0, 1].map((x) => on[idx(x, 0, z)] || on[idx(x, 1, z)]))
  const left = [1, 0].flatMap((y) => [0, 1].map((z) => on[idx(0, y, z)] || on[idx(1, y, z)]))

  const count = on.filter(Boolean).length

  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <div>
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-medium">搭一搭（共 {count} 块）</span>
          <div className="flex gap-1.5">
            {PRESETS.map((p) => (
              <Button
                key={p.name}
                size="sm"
                variant="soft"
                onClick={() => {
                  snd.click()
                  setOn(Array.from({ length: 8 }, (_, k) => p.cells.includes(k)))
                }}
              >
                {p.name}
              </Button>
            ))}
            <Button size="sm" variant="ghost" onClick={() => { snd.click(); setOn(Array.from({ length: 8 }, () => false)) }}>
              清空
            </Button>
          </div>
        </div>
        {[1, 0].map((y) => (
          <div key={y} className="mb-3">
            <div className="mb-1 text-xs text-text-3">{y === 1 ? '上层' : '下层'}（每格 = 一个位置，行=前后，列=左右）</div>
            <div className="grid grid-cols-2 gap-1.5 sm:max-w-60">
              {[1, 0].flatMap((z) =>
                [0, 1].map((x) => (
                  <button
                    key={idx(x, y, z)}
                    type="button"
                    onClick={() => toggle(idx(x, y, z))}
                    className={cn(
                      'flex aspect-square cursor-pointer flex-col items-center justify-center rounded-lg border text-xs font-medium transition-all active:scale-95',
                      on[idx(x, y, z)]
                        ? y === 1
                          ? 'border-gw-teal bg-gw-teal/15 text-gw-teal'
                          : 'border-gw-grape bg-gw-grape-soft text-gw-grape'
                        : 'border-dashed border-input text-text-3/60 hover:border-primary/50',
                    )}
                  >
                    {on[idx(x, y, z)] ? '方块' : '+'}
                    <span className="text-[10px] opacity-60">{z === 1 ? '后' : '前'}{x === 0 ? '左' : '右'}</span>
                  </button>
                )),
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-3">
        <ViewGrid title="从正面看" cells={front} />
        <ViewGrid title="从上面看" cells={top} />
        <ViewGrid title="从左面看" cells={left} />
      </div>
    </div>
  )
}
