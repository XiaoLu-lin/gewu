import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Play, Sparkles } from 'lucide-react'
import { LessonCard } from './components/LessonCard'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { snd } from '@/hooks/useSound'
import { findLesson, GRADES, lessonsOfGrade, type GradeId } from '@/data/lessons'
import { getLastVisit } from '@/lib/api'

/** 首页：品牌宣言 + 继续学习 + 学段切换 + 知识点实验卡片墙。 */
export function Home() {
  const [grade, setGrade] = useState<GradeId>('mid')
  const lessons = lessonsOfGrade(grade)
  const lastId = getLastVisit()
  const last = lastId ? findLesson(lastId) : undefined

  return (
    <div className="mx-auto w-full max-w-5xl px-5 pb-16">
      {/* hero */}
      <section className="bg-paper-dots mt-6 mb-8 rounded-3xl border border-border bg-card px-6 py-10 text-center shadow-sm sm:px-10 sm:py-14">
        <Badge variant="outline" className="mb-4 gap-1.5">
          <Sparkles className="size-3 text-gw-amber" />
          小学 · 初中 · 高中 理科可视化
        </Badge>
        <h1 className="mx-auto max-w-2xl text-3xl leading-snug font-bold sm:text-[40px] sm:leading-[1.25]">
          别只是记住公式，
          <br />
          去亲手<span className="text-gw-gradient font-display">拨动</span>它
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-text-2 sm:text-[15px]">
          每个知识点都是一台可以上手玩的实验仪器：拖一数轴上的红点，拨一拨抛物线的系数，
          答对了会撒彩带。先有直觉，再谈证明。
        </p>
      </section>

      {/* 继续上次 */}
      {last && last.status === 'ready' && (
        <Link
          to={`/lesson/${last.id}`}
          onClick={() => {
            setGrade(last.grade)
            snd.click()
          }}
          className="animate-rise mb-6 flex items-center justify-between rounded-2xl border border-primary/30 bg-gw-grape-soft/50 px-5 py-3.5 transition-all hover:-translate-y-0.5 hover:shadow-sm"
        >
          <span className="flex items-center gap-3">
            <span className="text-xl" aria-hidden>{last.glyph}</span>
            <span>
              <span className="block text-[11px] text-text-3">继续上次</span>
              <span className="text-sm font-semibold">{last.title}</span>
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-xs font-medium text-white">
            <Play className="size-3 fill-current" />
            回到实验
          </span>
        </Link>
      )}

      {/* 学段切换 */}
      <div className="mb-6 flex flex-col items-center gap-3">
        <Tabs
          value={grade}
          onValueChange={(v) => {
            setGrade(v as GradeId)
            snd.click()
          }}
        >
          <TabsList>
            {GRADES.map((g) => (
              <TabsTrigger key={g.id} value={g.id}>
                {g.label}
                <span className="text-[11px] text-text-3 opacity-70">{g.note}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <p className="text-xs text-text-3">
          {GRADES.find((g) => g.id === grade)?.note} · 实心实验已开放，虚线卡片在路上
        </p>
      </div>

      {/* 卡片墙 */}
      <div key={grade} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {lessons.map((lesson, i) => (
          <LessonCard key={lesson.id} lesson={lesson} index={i} />
        ))}
      </div>
    </div>
  )
}
