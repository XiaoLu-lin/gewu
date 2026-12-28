import { Suspense, useEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import { AlertTriangle, ArrowLeft, Lightbulb, Sigma } from 'lucide-react'
import { LessonExperiment } from '@/components/experiments'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { QuizCard } from '@/components/experiments/QuizCard'
import { GRADES, LESSON_INSIGHTS, findLesson, type Lesson } from '@/data/lessons'
import { FEATURED_LESSONS, relatedLessons } from '@/data/lessonNavigation'
import { lessonProgress, saveAnswer, useLearning, visitLesson } from '@/lib/learning'
import { trackEvent } from '@/lib/tracker'

export function LessonDetail() {
  const { id } = useParams<{ id: string }>()
  const lesson = id ? findLesson(id) : undefined
  if (!lesson || lesson.status !== 'ready') return <Navigate to="/" replace />
  return <LessonContent key={lesson.id} lesson={lesson} />
}

function LessonContent({ lesson }: { lesson: Lesson }) {
  const { state } = useLocation()
  const backTo = typeof state?.backTo === 'string' && (state.backTo === '/' || state.backTo.startsWith('/?'))
    ? state.backTo
    : '/'
  const [demo, setDemo] = useState(false)
  const [resetCount, setResetCount] = useState(0)
  const { records, username, status } = useLearning()
  const [visitError, setVisitError] = useState(false)
  const experimentStarted = useRef(false)
  const submitted = useRef(new Set<string>())
  const quizzes = lesson.quizzes ?? []
  const progress = lessonProgress(lesson, records[lesson.id])
  const related = relatedLessons(lesson)

  function scrollToSection(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function recordVisit(account: string) {
    setVisitError(false)
    return visitLesson(lesson.id, account).catch(() => setVisitError(true))
  }

  useEffect(() => {
    if (!username) return
    void visitLesson(lesson.id, username).catch(() => setVisitError(true))
  }, [lesson.id, username])

  function trackExperiment() {
    if (experimentStarted.current) return
    experimentStarted.current = true
    trackEvent('interact', 'lesson_experiment_started')
  }

  async function recordAnswer(quizId: string, chosen: number, submissionId: string) {
    const correct = username
      ? await saveAnswer(lesson.id, quizId, chosen, submissionId, username)
      : quizzes.find((quiz) => quiz.id === quizId)?.answer === chosen
    if (submitted.current.has(quizId)) return correct
    submitted.current.add(quizId)
    trackEvent('interact', 'lesson_quiz_submitted')
    if (submitted.current.size === quizzes.length) {
      trackEvent('interact', 'lesson_quiz_completed')
    }
    return correct
  }

  function toggleDemo() {
    setDemo(!demo)
    window.scrollTo(0, 0)
  }

  const grade = GRADES.find((g) => g.id === lesson.grade)!
  const badgeVariant = lesson.grade === 'pri' ? 'pri' : lesson.grade === 'hi' ? 'hi' : 'mid'
  const insight = LESSON_INSIGHTS[lesson.id]

  return (
    <div className={demo ? "mx-auto w-full max-w-screen-2xl px-5 pb-10" : "mx-auto w-full max-w-6xl px-5 pb-16"}>
      <div className="animate-rise py-6">
        <Button asChild variant="ghost" size="sm" className="-ml-2 h-10 sm:h-7">
          <Link to={backTo}>
            <ArrowLeft className="size-3.5" />
            返回知识点墙
          </Link>
        </Button>

        <div className="mt-3 flex flex-wrap items-center gap-2.5">
          <h1 className={demo ? "font-display text-3xl font-bold sm:text-5xl" : "font-display text-3xl font-bold"}>{lesson.title}</h1>
          <Badge variant={badgeVariant}>{grade.label}</Badge>
          <span className="font-mono text-xs tracking-widest text-primary">
            {'●'.repeat(lesson.difficulty)}
            <span className="text-text-3/50">{'○'.repeat(3 - lesson.difficulty)}</span>
          </span>
        </div>
        <p className="mt-1.5 text-sm text-text-3">{lesson.tagline}</p>
      </div>

      {!demo && (
        <nav aria-label="课程章节" className="sticky top-14 z-20 mb-5 flex flex-wrap items-center gap-2 border-b border-border bg-background py-2">
          <Button variant="ghost" size="sm" onClick={() => scrollToSection('experiment')}>实验</Button>
          {insight && <Button variant="ghost" size="sm" onClick={() => scrollToSection('formulas')}>公式</Button>}
          {quizzes.length > 0 && <Button variant="ghost" size="sm" onClick={() => scrollToSection('quiz')}>小测</Button>}
          <Button variant="soft" size="sm" className="ml-auto" onClick={toggleDemo}>开始演示</Button>
        </nav>
      )}

      {/* hook 引言 */}
      {!demo && (
        <div
          className="animate-rise mb-6 flex items-start gap-3 rounded-2xl border-l-4 border-primary bg-gw-grape-soft/60 px-5 py-4 text-sm leading-6 text-text-2"
          style={{ animationDelay: '80ms' }}
        >
          <Lightbulb className="mt-0.5 size-4.5 shrink-0 text-gw-amber" />
          {lesson.hook}
        </div>
      )}

      {/* 实验台：课堂演示主角，全宽呈现 */}
      <section
        id="experiment"
        className="animate-rise mb-10 scroll-mt-32 rounded-2xl border border-border bg-muted/25 p-4 sm:p-6"
        style={{ animationDelay: '160ms' }}
      >
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <h2 className="text-[15px] font-semibold">动手实验</h2>
          <Button variant="ghost" size="sm" className="ml-auto" onClick={() => setResetCount((value) => value + 1)}>重置实验</Button>
          {demo && <Button variant="soft" size="sm" onClick={toggleDemo}>退出演示</Button>}
        </div>
        <div
          onPointerDownCapture={(event) => {
            if (event.target instanceof Element && event.target.closest('button, [role="slider"], [data-slot="slider"], canvas, svg, input')) {
              trackExperiment()
            }
          }}
          onClickCapture={(event) => {
            if (event.target instanceof Element && event.target.closest('button')) trackExperiment()
          }}
          onKeyDownCapture={(event) => {
            if (event.target instanceof Element && event.target.matches('[role="slider"], input[type="range"]') &&
              ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'].includes(event.key)) {
              trackExperiment()
            }
          }}
        >
          <Suspense fallback={<p role="status" className="py-12 text-center text-sm">正在加载实验…</p>}>
            <LessonExperiment key={resetCount} lesson={lesson} demo={demo && FEATURED_LESSONS.includes(lesson.id)} />
          </Suspense>
        </div>
      </section>

      {/* 公式与难点：板书式公式卡 + 高频易错点提示 */}
      {!demo && insight && (
        <section id="formulas" className="animate-rise mb-10 scroll-mt-32" style={{ animationDelay: '240ms' }}>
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
      {!demo && lesson.steps && lesson.steps.length > 0 && (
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

      {/* 随堂小测：并排网格，作答后即时反馈并保存本机记录 */}
      {!demo && quizzes.length > 0 && (
        <section id="quiz" className="animate-rise scroll-mt-32" style={{ animationDelay: '400ms' }}>
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="text-[15px] font-semibold">随堂小测</h2>
            <span className="text-xs text-text-3">已答 {progress.answered}/{progress.total} 题 · 答对 {progress.correct} 题</span>
          </div>
          {status === 'ready' && !username && (
            <Link to="/learning" state={{ lessonId: lesson.id }} className="mb-3 inline-block text-sm text-primary underline underline-offset-4">
              登录后保存答题和错题
            </Link>
          )}
          {visitError && username && (
            <p role="alert" className="mb-3 text-sm text-destructive">
              学习记录保存失败。 <button onClick={() => void recordVisit(username)} className="underline">重试</button>
            </p>
          )}
          <div className="grid items-start gap-4 md:grid-cols-2 lg:grid-cols-3">
            {quizzes.map((quiz, i) => (
              <QuizCard
                key={`${username ?? 'guest'}:${quiz.id}:${records[lesson.id]?.answers[quiz.id]?.chosen ?? ''}`}
                quiz={quiz}
                order={{ index: i + 1, total: quizzes.length }}
                previousChoice={records[lesson.id]?.answers[quiz.id]?.chosen}
                previousCorrect={records[lesson.id]?.answers[quiz.id]?.correct}
                onResult={(chosen, submissionId) => recordAnswer(quiz.id, chosen, submissionId)}
              />
            ))}
          </div>
        </section>
      )}
      {!demo && related.length > 0 && (
        <section className="mt-10" aria-labelledby="related-heading">
          <h2 id="related-heading" className="mb-3 text-[15px] font-semibold">关联实验</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {related.map((item) => (
              <Link key={item.id} to={`/lesson/${item.id}`} state={{ backTo }} className="rounded-xl border border-border bg-card p-4 hover:border-primary">
                <span className="block text-sm font-semibold text-primary">{item.title}</span>
                <span className="mt-1 block text-sm text-text-2">{item.tagline}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
