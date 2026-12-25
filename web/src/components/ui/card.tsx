import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

/** 卡片：大圆角 + 分层阴影，hover 可浮起（LessonCard 等复用底版）。 */
function Card({ className, hover = false, ...props }: ComponentProps<'div'> & { hover?: boolean }) {
  return (
    <div
      data-slot="card"
      className={cn(
        'rounded-2xl border border-border bg-card text-card-foreground shadow-[0_1px_2px_rgba(33,31,43,0.04),0_10px_28px_-18px_rgba(33,31,43,0.25)]',
        hover &&
          'transition-[transform,box-shadow] duration-200 ease-[var(--ease-gw)] hover:-translate-y-1 hover:shadow-[0_2px_4px_rgba(33,31,43,0.05),0_18px_36px_-18px_rgba(33,31,43,0.32)]',
        className,
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card-header" className={cn('flex items-start gap-3 p-5', className)} {...props} />
}

function CardTitle({ className, ...props }: ComponentProps<'h3'>) {
  return <h3 data-slot="card-title" className={cn('text-[15px] leading-6 font-semibold', className)} {...props} />
}

function CardDescription({ className, ...props }: ComponentProps<'p'>) {
  return <p data-slot="card-description" className={cn('text-[13px] text-text-3', className)} {...props} />
}

function CardContent({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card-content" className={cn('p-5 pt-0', className)} {...props} />
}

export { Card, CardHeader, CardTitle, CardDescription, CardContent }
