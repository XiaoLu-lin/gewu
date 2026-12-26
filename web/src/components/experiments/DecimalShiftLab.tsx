import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { snd } from '@/hooks/useSound'
import { cn } from '@/lib/utils'

/** 小数点搬家：数字永远不动，动的只是小数点——×10 右移一格，÷10 左移一格。 */
export function DecimalShiftLab() {
  const [digits, setDigits] = useState(['3', '6', '0'])
  const [dotRight, setDotRight] = useState(1) // 小数点右侧的位数

  const times10 = () => {
    snd.click()
    if (dotRight === 0) {
      setDigits((d) => [...d, '0'])
    } else {
      setDotRight((p) => p - 1)
    }
  }

  const div10 = () => {
    snd.click()
    if (dotRight >= digits.length) {
      setDigits((d) => ['0', ...d])
      setDotRight((p) => p + 1)
    } else {
      setDotRight((p) => p + 1)
    }
  }

  const reset = () => {
    snd.click()
    setDigits(['3', '6', '0'])
    setDotRight(1)
  }

  const dotIndex = digits.length - dotRight // 小数点插在这个格子前
  const intPart = digits.slice(0, dotIndex).join('') || '0'
  const fracPart = digits.slice(dotIndex).join('')
  const value = Number(`${intPart}.${fracPart || '0'}`)
  const meters = (value / 10).toFixed(Math.max(0, 3 - digits.length + 1))

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-center gap-1 rounded-2xl border border-border bg-card px-6 py-8 shadow-sm">
        {digits.map((dg, i) => (
          <span key={i} className="flex items-center">
            {dotIndex === i && (
              <span className="mx-1 flex size-5 items-center justify-center">
                <span className="size-2.5 animate-pulse rounded-full bg-gw-coral" />
              </span>
            )}
            <span
              className={cn(
                'flex size-14 items-center justify-center rounded-xl font-mono text-3xl font-bold transition-colors',
                i === dotIndex - 1 && dotRight === 0 ? 'bg-gw-grape-soft text-gw-grape' : 'bg-muted text-foreground',
                dotIndex > 0 && i >= dotIndex && 'text-gw-coral',
              )}
            >
              {dg}
            </span>
          </span>
        ))}
        {dotIndex === digits.length && (
          <span className="mx-1 flex size-5 items-center justify-center">
            <span className="size-2.5 animate-pulse rounded-full bg-gw-coral" />
          </span>
        )}
      </div>

      <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
        <Button variant="soft" className="w-full sm:w-auto" onClick={div10}>÷ 10（左移一格）</Button>
        <span className="min-w-28 text-center font-mono text-xl font-bold">= {intPart}.{fracPart || '0'}</span>
        <Button variant="gradient" className="w-full sm:w-auto" onClick={times10}>× 10（右移一格）</Button>
      </div>

      <div className="grid gap-3 text-[13px] sm:grid-cols-2">
        <div className="rounded-xl border border-border bg-muted/40 px-4 py-3">
          <span className="text-text-3">换成米做单位：</span>
          {intPart}.{fracPart || '0'} 分米 = <span className="font-mono font-medium">{meters.replace(/0+$/, '').replace(/\.$/, '')}</span> 米
        </div>
        <div className="rounded-xl border border-border bg-muted/40 px-4 py-3">
          数字序列 <span className="font-mono font-medium">{digits.join('')}</span> 一个都没变，变的只有那个红点的位置。
        </div>
      </div>

      <p className="text-center text-xs text-text-3">
        位数不够时自动补 0（36 × 10 = 360，0.36 ÷ 10 = 0.036）
        <button type="button" onClick={reset} className="ml-2 inline-flex min-h-9 cursor-pointer items-center px-1 text-primary underline-offset-2 hover:underline">
          重置回 36.0
        </button>
      </p>
    </div>
  )
}
