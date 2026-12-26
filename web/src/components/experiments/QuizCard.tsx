import { useRef, useState } from 'react'
import { fireConfetti } from '@/components/Confetti'
import { Button } from '@/components/ui/button'
import { snd } from '@/hooks/useSound'
import { cn } from '@/lib/utils'
import type { Quiz } from '@/data/lessons'

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']

interface QuizCardProps {
  quiz: Quiz
  /** 第几题 / 共几题，用于标题角标 */
  order?: { index: number; total: number }
  previousChoice?: number
  previousCorrect?: boolean
  /** 登录后由后端保存并返回判分结果。 */
  onResult?: (chosen: number, submissionId: string) => Promise<boolean>
}

/** 随堂小测：选中 → 检查 → 对错反馈（音效 + 彩带 + 讲解）。 */
export function QuizCard({ quiz, order, previousChoice, previousCorrect, onResult }: QuizCardProps) {
  const [sel, setSel] = useState<number | null>(previousChoice ?? null)
  const [state, setState] = useState<'idle' | 'right' | 'wrong'>(
    previousChoice === undefined ? 'idle' : (previousCorrect ?? (previousChoice === quiz.answer)) ? 'right' : 'wrong',
  )

  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const submission = useRef<{ chosen: number; id: string } | null>(null)

  async function checkAnswer() {
    if (sel === null || busy) return
    const chosen = sel
    setBusy(true)
    setError('')
    try {
      let correct = chosen === quiz.answer
      if (onResult) {
        if (submission.current?.chosen !== chosen) {
          const bytes = crypto.getRandomValues(new Uint8Array(16))
          submission.current = { chosen, id: Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('') }
        }
        correct = await onResult(chosen, submission.current.id)
      }
      submission.current = null
      setState(correct ? 'right' : 'wrong')
      if (correct) {
        snd.ok()
        fireConfetti()
      } else {
        snd.bad()
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : '保存答题失败，请重试。')
    } finally {
      setBusy(false)
    }
  }

  const reset = () => {
    setSel(null)
    setState('idle')
    snd.click()
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="mb-1 flex items-center justify-between text-[11px] font-medium tracking-wider text-text-3">
        <span>随堂小测</span>
        {order && <span className="font-mono">{order.index}/{order.total}</span>}
      </div>
      <p className="mb-4 text-[15px] font-semibold">{quiz.prompt}</p>

      <div className="grid gap-2">
        {quiz.options.map((opt, i) => {
          const chosen = sel === i
          const showRight = state !== 'idle' && i === quiz.answer
          const showWrong = state === 'wrong' && chosen
          return (
            <button
              key={opt}
              type="button"
              aria-pressed={chosen}
              disabled={state !== 'idle' || busy}
              onClick={() => {
                setSel(i)
                snd.tick()
              }}
              className={cn(
                'flex w-full cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-all ease-[var(--ease-gw)]',
                'disabled:cursor-default',
                state === 'idle' &&
                  'hover:-translate-y-px hover:border-primary/50 active:scale-[0.98]',
                chosen && state === 'idle' && 'border-primary bg-primary/5 ring-2 ring-primary/25',
                !chosen && state !== 'idle' && 'opacity-55',
                showRight && 'border-success bg-success/10 opacity-100',
                showWrong && 'animate-shake border-destructive bg-destructive/5 opacity-100',
              )}
            >
              <span
                className={cn(
                  'flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
                  showRight
                    ? 'bg-success text-white'
                    : showWrong
                      ? 'bg-destructive text-white'
                      : chosen && state === 'idle'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-text-3',
                )}
              >
                {LETTERS[i]}
              </span>
              {opt}
            </button>
          )
        })}
      </div>

      {state === 'idle' ? (
        <>
          <Button
            variant="gradient"
            className="mt-4 w-full"
            disabled={sel === null || busy}
            onClick={checkAnswer}
          >
            {busy ? '正在检查…' : '检查答案'}
          </Button>
          {error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
        </>
      ) : (
        <div role="status"
          className={cn(
            'animate-pop mt-4 rounded-xl border px-4 py-3 text-sm',
            state === 'right'
              ? 'border-success/40 bg-success/10'
              : 'border-destructive/40 bg-destructive/5',
          )}
        >
          <div className="mb-1 font-semibold">
            {state === 'right' ? '🎉 答对了！' : '差一点点，再看一眼实验台'}
          </div>
          <p className="text-text-2">{quiz.explain}</p>
          <Button size="sm" variant="soft" className="mt-3" onClick={reset}>
            再试一次
          </Button>
        </div>
      )}
    </div>
  )
}
