import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { snd } from '@/hooks/useSound'
import { type Lesson } from '@/data/lessons'

const BADGE_VARIANT = { pri: 'pri', mid: 'mid', hi: 'hi' } as const
const GLYPH_BG = {
  pri: 'bg-gw-coral-soft',
  mid: 'bg-gw-grape-soft',
  hi: 'bg-gw-teal-soft',
} as const
const ACCENT_TEXT = {
  pri: 'text-gw-coral',
  mid: 'text-gw-grape',
  hi: 'text-gw-teal',
} as const

/** 首页知识点卡片：点击进入实验。 */
export function LessonCard({ lesson, index }: { lesson: Lesson; index: number }) {
  return (
    <Link
      to={`/lesson/${lesson.id}`}
      style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
      onClick={() => snd.click()}
      className="group animate-rise block rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-[0_1px_2px_rgba(33,31,43,0.04),0_10px_28px_-18px_rgba(33,31,43,0.25)] transition-[transform,box-shadow,border-color] duration-200 ease-[var(--ease-gw)] hover:-translate-y-1 hover:border-primary/35 hover:shadow-[0_2px_4px_rgba(33,31,43,0.05),0_18px_36px_-18px_rgba(33,31,43,0.32)]"
    >
      <div className="flex items-start gap-3.5">
        <span
          className={cn(
            'flex size-11 shrink-0 items-center justify-center rounded-2xl text-xl transition-transform duration-200 ease-[var(--ease-spring)] group-hover:-rotate-6 group-hover:scale-110',
            GLYPH_BG[lesson.grade],
          )}
          aria-hidden
        >
          {lesson.glyph}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-[15px] font-semibold">{lesson.title}</h3>
            <ArrowUpRight
              className={cn(
                'ml-auto size-4 shrink-0 opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100',
                ACCENT_TEXT[lesson.grade],
              )}
            />
          </div>
          <p className="mt-0.5 line-clamp-1 text-[13px] text-text-3">{lesson.tagline}</p>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between">
        <span className={cn('font-mono text-xs tracking-widest', ACCENT_TEXT[lesson.grade])}>
          {'●'.repeat(lesson.difficulty)}
          <span className="text-text-3/50">{'○'.repeat(3 - lesson.difficulty)}</span>
        </span>
        <Badge variant={BADGE_VARIANT[lesson.grade]}>进入实验</Badge>
      </div>
    </Link>
  )
}
