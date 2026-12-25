import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, Lightbulb, Star } from 'lucide-react'
import { LessonExperiment, QuizCard } from '@/components/experiments'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { GRADES, findLesson } from '@/data/lessons'
import { useFavorites } from '@/hooks/useFavorites'
import { reportAttempt, reportProgress, useProgress } from '@/hooks/useProgress'
import { snd } from '@/hooks/useSound'
import { setLastVisit } from '@/lib/api'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

/** 实验详情页：hook 引言 → 互动实验 → 分步拆解 → 随堂小测（多题，自动上报进度与错题）。 */
export function LessonDetail() {
  const { id } = useParams<{ id: string }>()
  const lesson = id ? findLesson(id) : undefined
  const { items } = useProgress()
  const { has, toggle } = useFavorites()

  // 每题状态：首次作答是否正确（计分用）+ 是否已答对（通关用）
  const [firstTry, setFirstTry] = useState<Record<string, boolean>>({})
  const [, setSolved] = useState<Set<string>>(new Set())
  const celebratedRef = useRef(false)

  const quizTotal = lesson?.quizzes?.length ?? 0

  useEffect(() => {
    if (!lesson || lesson.status !== 'ready') return
    setLastVisit(lesson.id)
    reportProgress(lesson.id, 'learning', 0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson?.id])

  const alreadyDone = useMemo(
    () => items.find((p) => p.lessonId === id)?.status === 'done',
    [items, id],
  )

  if (!lesson || lesson.status !== 'ready') return <Navigate to="/" replace />

  const grade = GRADES.find((g) => g.id === lesson.grade)!
  const badgeVariant = lesson.grade === 'pri' ? 'pri' : lesson.grade === 'hi' ? 'hi' : 'mid'
  const fav = has(lesson.id)

  const handleResult = (questionId: string, chosen: number, correct: boolean) => {
    reportAttempt(lesson.id, questionId, chosen, correct)
    setFirstTry((prev) => (questionId in prev ? prev : { ...prev, [questionId]: correct }))
    if (correct) {
      setSolved((prev) => {
        const next = new Set(prev).add(questionId)
        if (next.size === quizTotal && !celebratedRef.current) {
          celebratedRef.current = true
          const firstCorrect = Object.values({ ...firstTry, [questionId]: correct }).filter(Boolean).length
          const score = Math.round((firstCorrect / quizTotal) * 100)
          reportProgress(lesson.id, 'done', score)
          if (!alreadyDone) toast.success(`「${lesson.title}」已掌握，得分 ${score}`)
        }
        return next
      })
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-5 pb-16">
      <div className="animate-rise py-6">
        <Button asChild variant="ghost" size="sm" className="-ml-2">
          <Link to="/">
            <ArrowLeft className="size-3.5" />
            返回知识点墙
          </Link>
        </Button>

        <div className="mt-3 flex flex-wrap items-center gap-2.5">
          <h1 className="font-display text-3xl font-bold">{lesson.title}</h1>
          <Badge variant={badgeVariant}>{grade.label}</Badge>
          {alreadyDone && <Badge className="border border-success/40 bg-success/10 text-success">已掌握</Badge>}
          <span className="font-mono text-xs tracking-widest text-primary">
            {'●'.repeat(lesson.difficulty)}
            <span className="text-text-3/50">{'○'.repeat(3 - lesson.difficulty)}</span>
          </span>
          <button
            type="button"
            aria-label={fav ? '取消收藏' : '收藏知识点'}
            title={fav ? '取消收藏' : '收藏知识点'}
            onClick={() => {
              const on = toggle(lesson.id)
              snd.pick()
              toast(on ? `已收藏「${lesson.title}」` : '已取消收藏')
            }}
            className={cn(
              'ml-auto flex size-8 cursor-pointer items-center justify-center rounded-full border border-border transition-colors',
              fav ? 'border-gw-amber/50 bg-gw-amber/10 text-gw-amber' : 'text-text-3 hover:text-gw-amber',
            )}
          >
            <Star className={cn('size-4', fav && 'fill-current')} />
          </button>
        </div>
        <p className="mt-1.5 text-sm text-text-3">{lesson.tagline}</p>
      </div>

      {/* hook 引言 */}
      <div
        className="animate-rise mb-6 flex items-start gap-3 rounded-2xl border-l-4 border-primary bg-gw-grape-soft/60 px-5 py-4 text-sm leading-6 text-text-2"
        style={{ animationDelay: '80ms' }}
      >
        <Lightbulb className="mt-0.5 size-4.5 shrink-0 text-gw-amber" />
        {lesson.hook}
      </div>

      {/* 实验台 */}
      <section
        className="animate-rise mb-8 rounded-2xl border border-border bg-muted/25 p-4 sm:p-6"
        style={{ animationDelay: '160ms' }}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-[15px] font-semibold">动手实验</h2>
          <span className="text-xs text-text-3">拖一拖、拨一拨，读数会跟着你动</span>
        </div>
        <LessonExperiment lesson={lesson} />
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-[1.3fr_1fr]">
        {/* 分步拆解 */}
        {lesson.steps && (
          <section className="animate-rise" style={{ animationDelay: '240ms' }}>
            <h2 className="mb-3 text-[15px] font-semibold">一步步拆开看</h2>
            <div className="space-y-2.5">
              {lesson.steps.map((step, i) => (
                <details
                  key={step.title}
                  open={i === 0}
                  className="group rounded-xl border border-border bg-card px-4 py-3 shadow-sm transition-colors open:border-primary/30"
                >
                  <summary className="flex cursor-pointer list-none items-center gap-3 text-sm font-medium select-none [&::-webkit-details-marker]:hidden">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 font-mono text-xs font-semibold text-primary">
                      {i + 1}
                    </span>
                    {step.title}
                    <span className="ml-auto text-text-3 transition-transform group-open:rotate-90">›</span>
                  </summary>
                  <p className="mt-2 pl-9 text-sm leading-6 text-text-2">{step.body}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        {/* 随堂小测：多题依次作答 */}
        {lesson.quizzes && lesson.quizzes.length > 0 && (
          <section className="animate-rise space-y-4 lg:sticky lg:top-20" style={{ animationDelay: '320ms' }}>
            {lesson.quizzes.map((quiz, i) => (
              <QuizCard
                key={quiz.id}
                quiz={quiz}
                order={{ index: i + 1, total: lesson.quizzes!.length }}
                onResult={(chosen, correct) => handleResult(quiz.id, chosen, correct)}
              />
            ))}
          </section>
        )}
      </div>
    </div>
  )
}
