import { useEffect } from 'react'
import { Link, Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import { Volume2, VolumeX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { GRADES, findLesson } from '@/data/lessons'
import { setMuted, snd, useMuted } from '@/hooks/useSound'
import { setPageMeta } from '@/lib/pageMeta'
import { trackPageView } from '@/lib/tracker'

/** 全站布局：品牌头（音效开关）+ 页面出口 + 极简页脚。 */
export function AppLayout() {
  const muted = useMuted()
  const { pathname } = useLocation()

  // 切换页面时同步标题与分享描述、上报页面访问
  useEffect(() => {
    trackPageView(pathname)
    const lessonId = pathname.startsWith('/lesson/') ? pathname.slice('/lesson/'.length) : ''
    const lesson = lessonId ? findLesson(lessonId) : undefined
    if (lesson) {
      const grade = GRADES.find((g) => g.id === lesson.grade)?.label ?? ''
      setPageMeta(`${lesson.title}（${grade}）`, lesson.tagline)
    } else {
      setPageMeta()
    }
  }, [pathname])

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 border-b border-border bg-background">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-5">
          <Link to="/" className="group flex items-center gap-2.5 select-none">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-sm font-bold text-white shadow-sm transition-transform ease-[var(--ease-spring)] group-hover:-rotate-6 group-hover:scale-105 sm:size-8">
              格
            </span>
            <span className="font-display text-lg font-bold tracking-wide">格物</span>
            <span className="hidden text-[11px] tracking-[0.2em] text-text-3 uppercase sm:inline">
              GeWu Lab
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <Link to="/learning" className="rounded-lg px-2 py-2 text-sm text-text-2 hover:text-primary">我的学习</Link>
            <Button
              variant="ghost"
              size="icon"
              aria-label={muted ? '开启音效' : '静音音效'}
              title={muted ? '开启音效' : '静音音效'}
              onClick={() => {
                const next = !muted
                setMuted(next)
                if (!next) snd.click()
              }}
              className={muted ? 'text-text-3' : 'hover:text-primary'}
            >
              {muted ? <VolumeX className="size-4.5" /> : <Volume2 className="size-4.5" />}
            </Button>
          </div>
        </div>
      </header>

      <main key={pathname} className="flex-1">
        <Outlet />
      </main>

      <ScrollRestoration getKey={(location) => location.pathname === '/' ? location.pathname + location.search : location.key} />

      <footer className="border-t border-border/70 py-6 text-center text-xs text-text-3">
        格物 · 亲手拨动知识 —— 打开即用，无需注册
        {/* 部分互动设计改编自 MIT 开源项目 mathlearn（https://github.com/joeseesun/mathlearn）。 */}
      </footer>
    </div>
  )
}
