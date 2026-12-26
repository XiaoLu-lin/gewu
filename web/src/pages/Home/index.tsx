import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Flame, Search, X } from 'lucide-react'
import { LessonCard } from './components/LessonCard'
import { LessonIcon } from '@/components/LessonIcon'
import { GRADES, LESSONS, LESSON_INSIGHTS, type Lesson, type GradeId } from '@/data/lessons'
import { snd } from '@/hooks/useSound'

/** 首页招牌实验：老师最常拿来开场的三支。 */
const FEATURED = ['parabola-lab', 'circle-inscribed', 'probability-dice']

const GRADE_LABEL: Record<GradeId, string> = { pri: '小学', mid: '初中', hi: '高中' }
const FEATURED_ICON = {
  pri: 'bg-gw-coral-soft text-gw-coral',
  mid: 'bg-gw-grape-soft text-gw-grape',
  hi: 'bg-gw-teal-soft text-gw-teal',
} as const

function matches(lesson: Lesson, q: string): boolean {
  if (!q.trim()) return true
  const insight = LESSON_INSIGHTS[lesson.id]
  const hay = [
    lesson.title,
    lesson.tagline,
    lesson.hook,
    insight?.pitfall ?? '',
    ...(insight?.formulas.flatMap((f) => [f.expr, f.name, f.tip]) ?? []),
  ]
    .join(' ')
    .toLowerCase()
  return hay.includes(q.trim().toLowerCase())
}

export function Home() {
  const [query, setQuery] = useState('')
  const searching = query.trim().length > 0

  const filtered = useMemo(() => LESSONS.filter((l) => matches(l, query)), [query])

  const jump = (id: GradeId) => {
    document.getElementById(`grade-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-16">
      {/* 窄首屏：品牌一句话 + 搜索 */}
      <section className="bg-paper-dots mt-6 mb-6 rounded-3xl border border-border bg-card px-6 py-8 text-center shadow-sm sm:py-10">
        <h1 className="mx-auto max-w-2xl text-2xl leading-snug font-bold sm:text-[32px] sm:leading-[1.3]">
          {LESSONS.length} 个数学知识点，每一个都能<span className="text-gw-gradient font-display">上手拨动</span>
        </h1>
        <p className="mx-auto mt-2.5 max-w-xl text-sm leading-6 text-text-2">
          课堂上打开就用：拖滑杆、动动画、看公式自己长出来。搜一个词，直达你要讲的那一节课。
        </p>
        <div className="relative mx-auto mt-5 max-w-xl">
          <Search className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-text-3" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜知识点或公式，如：抛物线、判别式、a²−b²…"
            className="h-11 w-full rounded-2xl border border-border bg-background pr-10 pl-11 text-base outline-none transition-shadow placeholder:text-text-3/70 focus:border-primary/50 focus:ring-4 focus:ring-primary/10 sm:text-sm"
            aria-label="搜索知识点"
          />
          {searching && (
            <button
              onClick={() => setQuery('')}
              className="absolute top-1/2 right-3 -translate-y-1/2 text-text-3 hover:text-gw-coral"
              aria-label="清空搜索"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {GRADES.map((g) => (
            <button
              key={g.id}
              onClick={() => {
                setQuery('')
                jump(g.id)
              }}
              className="rounded-full border border-border bg-card px-3.5 py-2.5 text-[13px] text-text-2 transition-colors hover:border-primary/40 hover:text-primary sm:py-1.5"
            >
              {g.label} · {LESSONS.filter((l) => l.grade === g.id).length} 个
              <span className="ml-1.5 text-xs text-text-3">{g.note}</span>
            </button>
          ))}
        </div>
      </section>

      {searching ? (
        /* 搜索结果：跨学段平铺 */
        <section>
          <p className="mb-3 text-sm text-text-3">
            找到 <span className="font-mono font-semibold text-primary">{filtered.length}</span> 个与「{query.trim()}」相关的实验
          </p>
          {filtered.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filtered.map((lesson, i) => (
                <LessonCard key={lesson.id} lesson={lesson} index={i} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-card/50 px-6 py-12 text-center text-sm text-text-3">
              没有匹配的知识点——试试「函数」「面积」「概率」这类词。
            </div>
          )}
        </section>
      ) : (
        <>
          {/* 招牌实验 */}
          <section className="mb-10">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-[15px] font-semibold">
                <Flame className="size-4 text-gw-coral" />
                招牌实验
              </h2>
              <span className="text-xs text-text-3">开课热场三连，点开就能演示</span>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {FEATURED.map((id, i) => {
                const lesson = LESSONS.find((l) => l.id === id)!
                return (
                  <Link
                    key={id}
                    to={`/lesson/${id}`}
                    style={{ animationDelay: `${i * 60}ms` }}
                    onClick={() => snd.click()}
                    className="group animate-rise flex min-w-0 items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm transition-[transform,box-shadow,border-color] duration-200 ease-[var(--ease-gw)] hover:-translate-y-1 hover:border-primary/35 hover:shadow-[0_2px_4px_rgba(33,31,43,0.05),0_18px_36px_-18px_rgba(33,31,43,0.32)]"
                  >
                    <span className={`flex size-14 shrink-0 items-center justify-center rounded-2xl transition-transform duration-200 ease-[var(--ease-spring)] group-hover:-rotate-6 group-hover:scale-110 ${FEATURED_ICON[lesson.grade]}`}>
                      <LessonIcon lesson={lesson} className="size-8" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold">
                        {lesson.title}
                        <span className="ml-1.5 rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-normal text-primary">
                          {GRADE_LABEL[lesson.grade]}
                        </span>
                      </span>
                      <span className="mt-0.5 block truncate text-[13px] text-text-3">{lesson.tagline}</span>
                    </span>
                    <ArrowRight className="size-4 shrink-0 text-text-3 transition-all group-hover:translate-x-0.5 group-hover:text-primary" />
                  </Link>
                )
              })}
            </div>
          </section>

          {/* 学段分区：纵向铺开，一次看全 */}
          {GRADES.map((g) => {
            const lessons = LESSONS.filter((l) => l.grade === g.id)
            return (
              <section key={g.id} id={`grade-${g.id}`} className="mb-10 scroll-mt-20">
                <div className="mb-3 flex items-baseline gap-3">
                  <span
                    className={`inline-block h-4 w-1.5 rounded-full ${
                      g.id === 'pri' ? 'bg-gw-coral' : g.id === 'hi' ? 'bg-gw-teal' : 'bg-primary'
                    }`}
                  />
                  <h2 className="text-[17px] font-bold">{g.label}</h2>
                  <span className="text-xs text-text-3">
                    {g.note} · {lessons.length} 个实验
                  </span>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {lessons.map((lesson, i) => (
                    <LessonCard key={lesson.id} lesson={lesson} index={i} />
                  ))}
                </div>
              </section>
            )
          })}
        </>
      )}
    </div>
  )
}
