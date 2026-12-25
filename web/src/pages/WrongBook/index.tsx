import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, BookX, Check, Loader2, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { fireConfetti } from '@/components/Confetti'
import { findLesson } from '@/data/lessons'
import { reportAttempt, useProgress } from '@/hooks/useProgress'
import { snd } from '@/hooks/useSound'
import { api, type WrongItem } from '@/lib/api'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']

/** 错题本：列出答错的题，就地重做——答对即销账，答错继续累积。 */
export function WrongBook() {
  const [list, setList] = useState<WrongItem[] | null>(null)
  const { synced } = useProgress()

  useEffect(() => {
    api.getWrong().then(setList).catch(() => setList([]))
  }, [synced])

  if (list === null) {
    return (
      <div className="mx-auto flex max-w-3xl items-center justify-center gap-2 px-5 py-24 text-text-3">
        <Loader2 className="size-4 animate-spin" /> 正在打开错题本…
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-16">
      <div className="animate-rise py-6">
        <Button asChild variant="ghost" size="sm" className="-ml-2">
          <Link to="/me">
            <ArrowLeft className="size-3.5" />
            返回我的学习
          </Link>
        </Button>
        <div className="mt-3 flex items-center gap-2.5">
          <h1 className="font-display text-3xl font-bold">错题本</h1>
          <Badge variant="outline">{list.length} 题待消灭</Badge>
        </div>
        <p className="mt-1.5 text-sm text-text-3">答对一次就自动销账，答错会继续记着，直到你真的会。</p>
      </div>

      {list.length === 0 ? (
        <div className="animate-rise mt-6 flex flex-col items-center gap-3 rounded-3xl border border-border bg-card px-6 py-16 text-center shadow-sm">
          <BookX className="size-8 text-success" />
          <p className="text-sm font-medium">太棒了，暂时没有错题</p>
          <p className="text-xs text-text-3">去实验台再挑战几个知识点吧。</p>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {list.map((w) => (
            <WrongRow
              key={w.questionId}
              item={w}
              onResolved={() => {
                setList((prev) => (prev ?? []).filter((x) => x.questionId !== w.questionId))
                snd.ok()
                fireConfetti()
                toast.success('答对了，这题已移出错题本 🎉')
              }}
              onDismiss={() => {
                api.dismissWrong(w.lessonId, w.questionId).catch(() => undefined)
                setList((prev) => (prev ?? []).filter((x) => x.questionId !== w.questionId))
                snd.click()
                toast('已标记为暂不练习')
              }}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function WrongRow({ item, onResolved, onDismiss }: { item: WrongItem; onResolved: () => void; onDismiss: () => void }) {
  const [sel, setSel] = useState<number | null>(null)
  const [state, setState] = useState<'idle' | 'right' | 'wrong'>('idle')
  const lesson = findLesson(item.lessonId)

  return (
    <div className="animate-rise rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[11px] font-medium tracking-wider text-text-3">
          {lesson ? `${lesson.glyph} ${item.lessonTitle}` : item.lessonTitle}
        </span>
        <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-[11px] font-medium text-destructive">
          错 {item.wrongCount} 次
        </span>
      </div>
      <p className="mb-4 text-[15px] font-semibold">{item.prompt}</p>

      <div className="grid gap-2">
        {item.options.map((opt, i) => {
          const chosen = sel === i
          const showRight = state !== 'idle' && i === item.answer
          const showWrong = state === 'wrong' && chosen
          return (
            <button
              key={opt}
              type="button"
              disabled={state !== 'idle'}
              onClick={() => {
                setSel(i)
                snd.tick()
              }}
              className={cn(
                'flex w-full cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-all ease-[var(--ease-gw)] disabled:cursor-default',
                state === 'idle' && 'hover:border-primary/50 active:scale-[0.98]',
                chosen && state === 'idle' && 'border-primary bg-primary/5 ring-2 ring-primary/25',
                !chosen && state !== 'idle' && 'opacity-55',
                showRight && 'border-success bg-success/10 opacity-100',
                showWrong && 'animate-shake border-destructive bg-destructive/5 opacity-100',
              )}
            >
              <span
                className={cn(
                  'flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
                  showRight ? 'bg-success text-white' : showWrong ? 'bg-destructive text-white' : 'bg-muted text-text-3',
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
        <div className="mt-4 flex items-center gap-2">
          <Button
            variant="gradient"
            className="flex-1"
            disabled={sel === null}
            onClick={() => {
              const correct = sel === item.answer
              reportAttempt(item.lessonId, item.questionId, sel ?? -1, correct)
              if (correct) {
                setState('right')
                onResolved()
              } else {
                setState('wrong')
                snd.bad()
              }
            }}
          >
            检查答案
          </Button>
          <Button variant="ghost" size="icon" aria-label="暂不练习" title="暂不练习" onClick={onDismiss} className="text-text-3">
            <Trash2 className="size-4" />
          </Button>
        </div>
      ) : state === 'wrong' ? (
        <div className="animate-pop mt-4 rounded-xl border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm">
          <div className="mb-1 font-semibold">还差一点</div>
          <p className="text-text-2">{item.explain}</p>
          <Button
            size="sm"
            variant="soft"
            className="mt-3"
            onClick={() => {
              setSel(null)
              setState('idle')
              snd.click()
            }}
          >
            再试一次
          </Button>
        </div>
      ) : (
        <div className="animate-pop mt-4 flex items-center gap-2 rounded-xl border border-success/40 bg-success/10 px-4 py-3 text-sm font-medium text-success">
          <Check className="size-4" /> 已掌握，移出错题本
        </div>
      )}
    </div>
  )
}
