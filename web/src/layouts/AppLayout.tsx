import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { Moon, Search, Sun, User, Volume2, VolumeX } from 'lucide-react'
import { CommandSearch } from '@/components/CommandSearch'
import { Button } from '@/components/ui/button'
import { setMuted, snd, useMuted } from '@/hooks/useSound'
import { toggleTheme, useTheme } from '@/hooks/useTheme'
import { cn } from '@/lib/utils'

/** 全站布局：品牌头（搜索 / 我的学习 / 主题 / 音效开关）+ 页面出口 + 极简页脚。 */
export function AppLayout() {
  const muted = useMuted()
  const { dark } = useTheme()
  const { pathname } = useLocation()
  const [searchOpen, setSearchOpen] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((o) => !o)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 border-b border-border bg-background">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-3 px-5">
          <Link to="/" className="group flex shrink-0 items-center gap-2.5 select-none">
            <span className="flex size-8 items-center justify-center rounded-xl bg-primary text-sm font-bold text-white shadow-sm transition-transform ease-[var(--ease-spring)] group-hover:-rotate-6 group-hover:scale-105">
              格
            </span>
            <span className="font-display text-lg font-bold tracking-wide">格物</span>
            <span className="hidden text-[11px] tracking-[0.2em] text-text-3 uppercase sm:inline">
              GeWu Lab
            </span>
          </Link>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setSearchOpen(true)
                snd.click()
              }}
              className="hidden h-8 w-44 cursor-pointer items-center gap-2 rounded-lg border border-border bg-muted/50 px-2.5 text-xs text-text-3 transition-colors hover:border-primary/40 hover:text-text-2 sm:flex"
            >
              <Search className="size-3.5" />
              搜索知识点…
              <kbd className="ml-auto rounded border border-border bg-background px-1 font-mono text-[10px]">⌘K</kbd>
            </button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="搜索知识点"
              title="搜索知识点 (⌘K)"
              onClick={() => setSearchOpen(true)}
              className="sm:hidden"
            >
              <Search className="size-4.5" />
            </Button>
            <Link
              to="/me"
              onClick={() => snd.click()}
              className={cn(
                'flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-sm text-text-2 transition-colors hover:bg-muted hover:text-primary',
                pathname.startsWith('/me') || pathname.startsWith('/wrong') ? 'bg-muted text-primary' : '',
              )}
            >
              <User className="size-4" />
              <span className="hidden sm:inline">我的学习</span>
            </Link>
            <Button
              variant="ghost"
              size="icon"
              aria-label={dark ? '切换浅色模式' : '切换深色模式'}
              title={dark ? '浅色模式' : '深色模式'}
              onClick={() => {
                toggleTheme()
                snd.click()
              }}
            >
              {dark ? <Sun className="size-4.5" /> : <Moon className="size-4.5" />}
            </Button>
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

      <footer className="border-t border-border/70 py-6 text-center text-xs text-text-3">
        格物 · 亲手拨动知识 —— 离线可用，进度自动同步
      </footer>

      <CommandSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  )
}
