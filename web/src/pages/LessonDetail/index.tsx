import { Link, Navigate, useParams } from 'react-router-dom'
import { AlertTriangle, ArrowLeft, Lightbulb, Sigma } from 'lucide-react'
import { LessonExperiment, QuizCard } from '@/components/experiments'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { GRADES, LESSON_INSIGHTS, findLesson } from '@/data/lessons'

/** 实验详情页：hook 引言 → 互动实验 → 分步拆解 → 随堂小测（纯课堂演示，无账号体系）。 */
export function LessonDetail() {
  const { id } = useParams<{ id: string }>()
  const lesson = id ? findLesson(id) : undefined
  if (!lesson || lesson.status !== 'ready') return <Navigate to="/" replace />

  const grade = GRADES.find((g) => g.id === lesson.grade)!
  const badgeVariant = lesson.grade === 'pri' ? 'pri' : lesson.grade === 'hi' ? 'hi' : 'mid'
  const insight = LESSON_INSIGHTS[lesson.id]

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-16">
      <div className="animate-rise py-6">
        <Button asChild variant="ghost" size="sm" className="-ml-2 h-10 sm:h-7">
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

      {/* 实验台：课堂演示主角，全宽呈现 */}
      <section
        className="animate-rise mb-10 rounded-2xl border border-border bg-muted/25 p-4 sm:p-6"
        style={{ animationDelay: '160ms' }}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-[15px] font-semibold">动手实验</h2>
          <span className="text-xs text-text-3">拖一拖、拨一拨，读数会跟着你动</span>
        </div>
        <LessonExperiment lesson={lesson} />
      </section>

      {/* 公式与难点：板书式公式卡 + 高频易错点提示 */}
      {insight && (
        <section className="animate-rise mb-10" style={{ animationDelay: '240ms' }}>
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="flex items-center gap-1.5 text-[15px] font-semibold">
              <Sigma className="size-4 text-primary" />
              公式与难点
            </h2>
            <span className="text-xs text-text-3">实验做完，把结论钉在黑板上</span>
          </div>
          <div className="grid items-stretch gap-3 md:grid-cols-2 lg:grid-cols-3">
            {insight.formulas.map((formula) => (
              <div key={formula.expr} className="flex flex-col rounded-xl border border-border bg-card px-4 py-3.5 shadow-sm">
                <span className="text-xs font-medium text-text-3">{formula.name}</span>
                <span className="mt-1.5 font-mono text-[15px] font-semibold text-gw-grape">{formula.expr}</span>
                <span className="mt-2 text-[13px] leading-5 text-text-2">{formula.tip}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-gw-coral/30 bg-gw-coral-soft/50 px-4 py-3 text-sm leading-6">
            <AlertTriangle className="mt-1 size-4 shrink-0 text-gw-coral" />
            <span>
              <span className="font-semibold text-gw-coral">易错点：</span>
              {insight.pitfall}
            </span>
          </div>
        </section>
      )}

      {/* 分步拆解：两列卡片，全部摊开，方便逐条讲解 */}
      {lesson.steps && lesson.steps.length > 0 && (
        <section className="animate-rise mb-10" style={{ animationDelay: '320ms' }}>
          <h2 className="mb-3 text-[15px] font-semibold">一步步拆开看</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {lesson.steps.map((step, i) => (
              <div key={step.title} className="rounded-xl border border-border bg-card px-4 py-3.5 shadow-sm">
                <div className="flex items-center gap-3 text-sm font-medium">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 font-mono text-xs font-semibold text-primary">
                    {i + 1}
                  </span>
                  {step.title}
                </div>
                <p className="mt-2 pl-9 text-sm leading-6 text-text-2">{step.body}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 随堂小测：并排网格，课堂提问用，答完即反馈，不记录 */}
      {lesson.quizzes && lesson.quizzes.length > 0 && (
        <section className="animate-rise" style={{ animationDelay: '400ms' }}>
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="text-[15px] font-semibold">随堂小测</h2>
            <span className="text-xs text-text-3">先让学生说结论，再点「检查答案」</span>
          </div>
          <div className="grid items-start gap-4 md:grid-cols-2 lg:grid-cols-3">
            {lesson.quizzes.map((quiz, i) => (
              <QuizCard key={quiz.id} quiz={quiz} order={{ index: i + 1, total: lesson.quizzes!.length }} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
