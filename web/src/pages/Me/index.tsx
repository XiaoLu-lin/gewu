import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BookX, Flame, Play, Share2, Star } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { GRADES, LESSONS, findLesson } from '@/data/lessons'
import { useFavorites } from '@/hooks/useFavorites'
import { summarize, useProgress } from '@/hooks/useProgress'
import { snd } from '@/hooks/useSound'
import { api, getLastVisit, type Streak } from '@/lib/api'
import { cn } from '@/lib/utils'

const GRADE_LABEL = Object.fromEntries(GRADES.map((g) => [g.id, g.label]))

/** 进度环：SVG stroke-dasharray 实现。 */
function Ring({ pct }: { pct: number }) {
  const r = 44
  const c = 2 * Math.PI * r
  return (
    <svg width="112" height="112" viewBox="0 0 112 112" className="-rotate-90">
      <circle cx="56" cy="56" r={r} fill="none" stroke="var(--muted)" strokeWidth="10" />
      <circle
        cx="56"
        cy="56"
        r={r}
        fill="none"
        stroke="var(--primary)"
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={`${(c * pct) / 100} ${c}`}
        className="transition-[stroke-dasharray] duration-700 ease-[var(--ease-gw)]"
      />
    </svg>
  )
}

/** 我的学习：总览进度、连续天数、继续学习、收藏与错题入口、分享学习报告。 */
export function Me() {
  const { items, streak } = useProgress()
  const { favs } = useFavorites()
  const [wrongCount, setWrongCount] = useState<number | null>(null)
  const navigate = useNavigate()

  useEffect(() => {
    api.getWrong().then((w) => setWrongCount(w.length)).catch(() => setWrongCount(null))
  }, [])

  const { byGrade, done, total } = useMemo(() => summarize(LESSONS, items), [items])
  const pct = total === 0 ? 0 : Math.round((done / total) * 100)
  const last = getLastVisit() ? findLesson(getLastVisit()!) : undefined
  const favLessons = favs.map(findLesson).filter(Boolean) as typeof LESSONS

  const shareReport = async () => {
    snd.click()
    let st: Streak = streak
    try {
      const remote = await api.getProgress()
      st = remote.streak
    } catch {
      /* 离线用本地值 */
    }
    const canvas = document.createElement('canvas')
    canvas.width = 900
    canvas.height = 450
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, 900, 450)
    ctx.fillStyle = '#5645d4'
    ctx.fillRect(0, 0, 900, 10)
    ctx.fillStyle = '#1a1a1a'
    ctx.font = 'bold 44px -apple-system, "PingFang SC", sans-serif'
    ctx.fillText('格物 · 学习报告', 60, 100)
    ctx.font = '28px -apple-system, "PingFang SC", sans-serif'
    ctx.fillStyle = '#37352f'
    ctx.fillText(`已掌握知识点   ${done} / ${total}`, 60, 200)
    ctx.fillText(`完成度   ${pct}%`, 60, 255)
    ctx.fillText(`连续学习   ${st.days} 天 🔥`, 60, 310)
    ctx.fillText(`待消灭错题   ${wrongCount ?? '—'} 题`, 60, 365)
    ctx.fillStyle = '#a4a097'
    ctx.font = '20px -apple-system, "PingFang SC", sans-serif'
    ctx.fillText('别只是记住公式，去亲手拨动它 · 格物 GeWu Lab', 60, 420)
    const a = document.createElement('a')
    a.download = 'gewu-学习报告.png'
    a.href = canvas.toDataURL('image/png')
    a.click()
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-5 pb-16">
      <h1 className="animate-rise mt-8 mb-6 font-display text-3xl font-bold">我的学习</h1>

      {/* 总览卡 */}
      <section className="animate-rise mb-6 grid gap-6 rounded-3xl border border-border bg-card p-6 shadow-sm sm:grid-cols-[auto_1fr] sm:p-8" style={{ animationDelay: '80ms' }}>
        <div className="relative mx-auto">
          <Ring pct={pct} />
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display text-2xl font-bold">{pct}%</span>
            <span className="text-[11px] text-text-3">完成度</span>
          </div>
        </div>
        <div>
          <div className="mb-4 flex flex-wrap gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gw-coral-soft px-3 py-1 text-sm font-medium text-gw-coral">
              <Flame className="size-4" /> 连续 {streak.days} 天
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-sm text-text-2">
              已掌握 {done}/{total} 个实验
            </span>
            <Link
              to="/wrong"
              className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-sm text-text-2 transition-colors hover:text-primary"
            >
              <BookX className="size-4" /> 错题本 {wrongCount === null ? '' : `· ${wrongCount}`}
            </Link>
          </div>
          <div className="space-y-3">
            {GRADES.map((g) => {
              const stat = byGrade[g.id] ?? { done: 0, total: 0 }
              const p = stat.total === 0 ? 0 : Math.round((stat.done / stat.total) * 100)
              return (
                <div key={g.id} className="flex items-center gap-3 text-sm">
                  <span className="w-10 shrink-0 text-text-2">{g.label}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                    <div
                      className={cn(
                        'h-full rounded-full transition-[width] duration-700 ease-[var(--ease-gw)]',
                        g.id === 'pri' ? 'bg-gw-coral' : g.id === 'hi' ? 'bg-gw-teal' : 'bg-gw-grape',
                      )}
                      style={{ width: `${p}%` }}
                    />
                  </div>
                  <span className="w-14 shrink-0 text-right font-mono text-xs text-text-3">
                    {stat.done}/{stat.total}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* 继续学习 */}
      {last && last.status === 'ready' && (
        <section className="animate-rise mb-6 flex items-center justify-between rounded-2xl border border-primary/30 bg-gw-grape-soft/50 px-5 py-4" style={{ animationDelay: '160ms' }}>
          <div className="flex items-center gap-3">
            <span className="text-2xl" aria-hidden>{last.glyph}</span>
            <div>
              <div className="text-xs text-text-3">继续上次</div>
              <div className="text-sm font-semibold">{last.title}</div>
            </div>
          </div>
          <Button size="sm" variant="gradient" onClick={() => { snd.click(); navigate(`/lesson/${last.id}`) }}>
            <Play className="size-3.5" />
            进入实验
          </Button>
        </section>
      )}

      {/* 收藏 */}
      <section className="animate-rise mb-6" style={{ animationDelay: '240ms' }}>
        <h2 className="mb-3 flex items-center gap-1.5 text-[15px] font-semibold">
          <Star className="size-4 text-gw-amber" /> 我的收藏
        </h2>
        {favLessons.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-input px-5 py-6 text-sm text-text-3">
            还没有收藏。在知识点卡片或详情页点 ☆ 收藏常翻的实验。
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {favLessons.map((l) => (
              <Link
                key={l.id}
                to={`/lesson/${l.id}`}
                onClick={() => snd.click()}
                className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 text-sm shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/40"
              >
                <span className="text-lg" aria-hidden>{l.glyph}</span>
                <span className="min-w-0 flex-1 truncate font-medium">{l.title}</span>
                <Badge variant={l.grade === 'pri' ? 'pri' : l.grade === 'hi' ? 'hi' : 'mid'}>
                  {GRADE_LABEL[l.grade]}
                </Badge>
              </Link>
            ))}
          </div>
        )}
      </section>

      <Button variant="soft" onClick={shareReport}>
        <Share2 className="size-4" />
        生成学习报告图
      </Button>
    </div>
  )
}
