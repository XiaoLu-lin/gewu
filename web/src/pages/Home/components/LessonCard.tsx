import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { LessonIcon } from '@/components/LessonIcon'
import { cn } from '@/lib/utils'
import { snd } from '@/hooks/useSound'
import { LESSON_INSIGHTS, type Lesson } from '@/data/lessons'

const BADGE_VARIANT = { pri: 'pri', mid: 'mid', hi: 'hi' } as const
const STAGE_BG = {
  pri: 'bg-gradient-to-br from-gw-coral-soft via-gw-coral-soft/40 to-gw-amber/10',
  mid: 'bg-gradient-to-br from-gw-grape-soft via-gw-grape-soft/40 to-gw-coral-soft/40',
  hi: 'bg-gradient-to-br from-gw-teal-soft via-gw-teal-soft/40 to-gw-grape-soft/40',
} as const
const ACCENT_TEXT = {
  pri: 'text-gw-coral',
  mid: 'text-gw-grape',
  hi: 'text-gw-teal',
} as const

/** 首页知识点卡片：演示台视觉块 + 公式片段 + 点击进入实验。 */
export function LessonCard({ lesson, index, backTo }: { lesson: Lesson; index: number; backTo: string }) {
  const peek = LESSON_INSIGHTS[lesson.id]?.formulas[0]?.expr ?? ''
  return (
    <Link
      to={`/lesson/${lesson.id}`}
      state={{ backTo }}
      style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
      onClick={() => snd.click()}
      className="group animate-rise block rounded-2xl border border-border bg-card p-3 text-card-foreground shadow-[0_1px_2px_rgba(33,31,43,0.04),0_10px_28px_-18px_rgba(33,31,43,0.25)] transition-[transform,box-shadow,border-color] duration-200 ease-[var(--ease-gw)] hover:-translate-y-1 hover:border-primary/35 hover:shadow-[0_2px_4px_rgba(33,31,43,0.05),0_18px_36px_-18px_rgba(33,31,43,0.32)]"
    >
      <div className={cn('bg-paper-dots relative flex h-16 items-center justify-center overflow-hidden rounded-xl', STAGE_BG[lesson.grade])}>
        <LessonIcon
          lesson={lesson}
          className={cn('size-9 transition-transform duration-200 ease-[var(--ease-spring)] group-hover:-rotate-6 group-hover:scale-110', ACCENT_TEXT[lesson.grade])}
        />
        {peek && (
          <span className={cn('absolute right-2.5 bottom-1 max-w-[85%] truncate font-mono text-[10px] opacity-55', ACCENT_TEXT[lesson.grade])}>
            {peek.length > 20 ? `${peek.slice(0, 20)}…` : peek}
          </span>
        )}
      </div>
      <div className="mt-3 flex items-center gap-2 px-1">
        <h3 className="truncate text-[15px] font-semibold">{lesson.title}</h3>
        <ArrowUpRight
          className={cn(
            'ml-auto size-4 shrink-0 opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100',
            ACCENT_TEXT[lesson.grade],
          )}
        />
      </div>
      <p className="mt-0.5 line-clamp-1 px-1 text-[13px] text-text-3">{lesson.tagline}</p>
      <div className="mt-2.5 flex items-center justify-between px-1 pb-0.5">
        <span className={cn('font-mono text-xs tracking-widest', ACCENT_TEXT[lesson.grade])}>
          {'●'.repeat(lesson.difficulty)}
          <span className="text-text-3/50">{'○'.repeat(3 - lesson.difficulty)}</span>
        </span>
        <Badge variant={BADGE_VARIANT[lesson.grade]}>进入实验</Badge>
      </div>
    </Link>
  )
}
