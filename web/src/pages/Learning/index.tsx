import { useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { QuizCard } from '@/components/experiments/QuizCard'
import { LESSONS, findLesson } from '@/data/lessons'
import { lessonProgress, refreshLearning, saveAnswer, signOut, useLearning } from '@/lib/learning'
import { Button } from '@/components/ui/button'
import { AccountForm } from './AccountForm'

export function Learning() {
  const { records, username, status } = useLearning()
  const { state } = useLocation()
  const navigate = useNavigate()
  const [accountError, setAccountError] = useState('')
  const [signingOut, setSigningOut] = useState(false)
  const [params, setParams] = useSearchParams()
  const [reviewFeedback, setReviewFeedback] = useState('')
  const reviewing = params.get('view') === 'wrong'
  const visited = LESSONS.filter((lesson) => records[lesson.id])
    .sort((a, b) => records[b.id].visitedAt - records[a.id].visitedAt)
  const wrong = visited.flatMap((lesson) =>
    (lesson.quizzes ?? [])
      .filter((quiz) => records[lesson.id].answers[quiz.id]?.wrong)
      .map((quiz) => ({ lesson, quiz })),
  )

  async function handleSignOut() {
    setSigningOut(true)
    setAccountError('')
    try {
      await signOut()
      setReviewFeedback('')
    } catch (error) {
      setAccountError(error instanceof Error ? error.message : '退出失败，请重试。')
    } finally {
      setSigningOut(false)
    }
  }

  function handleSignedIn() {
    const lesson = typeof state?.lessonId === 'string' ? findLesson(state.lessonId) : undefined
    if (lesson) navigate(`/lesson/${lesson.id}#quiz`, { replace: true })
  }

  if (!username) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-8">
        <h1 className="font-display text-3xl font-bold">我的学习</h1>
        <p className="mt-2 text-sm text-text-2">登录后，换设备也能继续学习和回练错题。</p>
        {status === 'ready' && <AccountForm onSignedIn={handleSignedIn} />}
        {status === 'error' && (
          <p role="alert" className="mt-4 text-sm text-destructive">
            无法加载账号状态。 <button className="underline" onClick={() => void refreshLearning().catch(() => undefined)}>重试</button>
          </p>
        )}
        {(status === 'idle' || status === 'loading') && <p role="status" className="mt-4 text-sm">正在检查登录状态…</p>}
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold">我的学习</h1>
          <p className="mt-2 text-sm text-text-2">{username} · 学习记录和错题已同步到账号。</p>
        </div>
        <Button variant="ghost" disabled={signingOut} onClick={handleSignOut}>
          {signingOut ? '正在退出…' : '退出登录'}
        </Button>
      </div>
      {accountError && <p role="alert" className="mt-2 text-sm text-destructive">{accountError}</p>}
      <div className="my-5 flex flex-wrap gap-2">
        {[
          { label: '最近学习', value: '' },
          { label: `错题回练（${wrong.length}）`, value: 'wrong' },
        ].map(({ label, value }) => (
          <button
            key={value}
            aria-pressed={reviewing === Boolean(value)}
            onClick={() => setParams(value ? { view: value } : {})}
            className="rounded-full border border-border px-4 py-2 text-sm aria-pressed:border-primary aria-pressed:text-primary"
          >
            {label}
          </button>
        ))}
      </div>
      {reviewing && reviewFeedback && <p role="status" className="mb-4 text-sm text-success">{reviewFeedback}</p>}
      {reviewing ? (
        <section aria-label="错题回练" className="grid items-start gap-4 md:grid-cols-2">
          {wrong.map(({ lesson, quiz }) => (
            <div key={quiz.id}>
              <Link className="mb-2 inline-block text-sm font-semibold text-primary" to={`/lesson/${lesson.id}`}>
                {lesson.title}
              </Link>
              <QuizCard
                quiz={quiz}
                onResult={async (chosen, submissionId) => {
                  const correct = await saveAnswer(lesson.id, quiz.id, chosen, submissionId, username)
                  setReviewFeedback(correct ? `答对了，已从错题中移除「${lesson.title}」的这道题。` : '')
                  return correct
                }}
              />
            </div>
          ))}
          {!wrong.length && <p role="status" className="text-sm text-text-2">暂无待复习的错题。</p>}
        </section>
      ) : (
        <section aria-label="最近学习" className="grid gap-3 md:grid-cols-2">
          {visited.map((lesson) => {
            const { answered, total, correct } = lessonProgress(lesson, records[lesson.id])
            return (
              <Link key={lesson.id} to={`/lesson/${lesson.id}`} className="rounded-xl border border-border bg-card p-4 hover:border-primary">
                <span className="block font-semibold">{lesson.title}</span>
                <span className="mt-1 block text-sm text-text-2">
                  {answered ? `已答 ${answered}/${total} 题 · 答对 ${correct} 题` : '继续做实验'}
                </span>
              </Link>
            )
          })}
          {!visited.length && (
            <Link to="/" className="rounded-xl border border-border p-4 text-sm text-primary">
              还没有学习记录，去选一个实验
            </Link>
          )}
        </section>
      )}
    </div>
  )
}
