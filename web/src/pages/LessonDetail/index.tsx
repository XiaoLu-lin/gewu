import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, Lightbulb } from 'lucide-react'
import { LessonExperiment, QuizCard } from '@/components/experiments'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { GRADES, findLesson } from '@/data/lessons'

/** 实验详情页：hook 引言 → 互动实验 → 分步拆解 → 随堂小测（纯课堂演示，无账号体系）。 */
export function LessonDetail() {
  const { id } = useParams<{ id: string }>()
  const lesson = id ? findLesson(id) : undefined
  if (!lesson || lesson.status !== 'ready') return <Navigate to="/" replace />

  const grade = GRADES.find((g) => g.id === lesson.grade)!
  const badgeVariant = lesson.grade === 'pri' ? 'pri' : lesson.grade === 'hi' ? 'hi' : 'mid'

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
          <span className="font-mono text-xs tracking-widest text-primary">
            {'●'.repeat(lesson.difficulty)}
            <span className="text-text-3/50">{'○'.repeat(3 - lesson.difficulty)}</span>
          </span>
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

        {/* 随堂小测：课堂提问用，答完即反馈，不记录 */}
        {lesson.quizzes && lesson.quizzes.length > 0 && (
          <section className="animate-rise space-y-4 lg:sticky lg:top-20" style={{ animationDelay: '320ms' }}>
            {lesson.quizzes.map((quiz, i) => (
              <QuizCard key={quiz.id} quiz={quiz} order={{ index: i + 1, total: lesson.quizzes!.length }} />
            ))}
          </section>
        )}
      </div>
    </div>
  )
}
