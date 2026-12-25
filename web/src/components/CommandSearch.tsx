/*
 * Ctrl/⌘+K 全局搜索：服务端 /lessons?q= 为主，输入防抖 200ms；
 * 后端不可用时回退本地 LESSONS 过滤，保证离线可用。
 */

import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CornerDownLeft, Search } from 'lucide-react'
import { GRADES, LESSONS, type Lesson } from '@/data/lessons'
import { api } from '@/lib/api'
import { snd } from '@/hooks/useSound'
import { cn } from '@/lib/utils'

const BADGE_VARIANT = { pri: '小学', mid: '初中', hi: '高中' } as const

interface Props {
  open: boolean
  onClose: () => void
}

export function CommandSearch({ open, onClose }: Props) {
  const [q, setQ] = useState('')
  const [remote, setRemote] = useState<Lesson[] | null>(null)
  const [cursor, setCursor] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (open) {
      setQ('')
      setCursor(0)
      setTimeout(() => inputRef.current?.focus(), 0)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const t = setTimeout(() => {
      api
        .searchLessons(q)
        .then((ls) => setRemote(ls as unknown as Lesson[]))
        .catch(() => setRemote(null))
    }, 200)
    return () => clearTimeout(t)
  }, [q, open])

  const results = useMemo(() => {
    if (remote && remote.length > 0) return remote
    const kw = q.trim().toLowerCase()
    if (!kw) return LESSONS
    return LESSONS.filter((l) => (l.title + l.tagline + l.id).toLowerCase().includes(kw))
  }, [q, remote])

  useEffect(() => setCursor(0), [results.length])

  if (!open) return null

  const go = (lesson: Lesson) => {
    snd.click()
    onClose()
    if (lesson.status === 'ready') navigate(`/lesson/${lesson.id}`)
    else navigate('/')
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 px-4 pt-[12vh]"
      onClick={onClose}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose()
        if (e.key === 'ArrowDown') {
          e.preventDefault()
          setCursor((c) => Math.min(c + 1, results.length - 1))
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault()
          setCursor((c) => Math.max(c - 1, 0))
        }
        if (e.key === 'Enter' && results[cursor]) go(results[cursor])
      }}
    >
      <div
        className="animate-pop w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-border px-4 py-3">
          <Search className="size-4 shrink-0 text-text-3" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="搜索知识点，如：数轴、抛物线、三角函数…"
            className="w-full bg-transparent text-sm outline-none placeholder:text-text-3"
          />
          <kbd className="shrink-0 rounded-md border border-border px-1.5 py-0.5 font-mono text-[10px] text-text-3">
            ESC
          </kbd>
        </div>
        <ul className="max-h-[50vh] overflow-y-auto py-1.5">
          {results.length === 0 && (
            <li className="px-4 py-6 text-center text-sm text-text-3">没有匹配的知识点</li>
          )}
          {results.map((l, i) => (
            <li key={l.id}>
              <button
                type="button"
                onClick={() => go(l)}
                onMouseEnter={() => setCursor(i)}
                className={cn(
                  'flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors',
                  i === cursor ? 'bg-primary/8 text-foreground' : 'hover:bg-muted/60',
                )}
              >
                <span className="text-lg" aria-hidden>
                  {l.glyph}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{l.title}</span>
                  <span className="block truncate text-xs text-text-3">{l.tagline}</span>
                </span>
                <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[11px] text-text-3">
                  {BADGE_VARIANT[l.grade]}
                </span>
                {l.status !== 'ready' && (
                  <span className="shrink-0 text-[11px] text-text-3">即将上线</span>
                )}
                {i === cursor && <CornerDownLeft className="size-3.5 shrink-0 text-text-3" />}
              </button>
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-between border-t border-border px-4 py-2 text-[11px] text-text-3">
          <span>↑↓ 选择 · Enter 进入</span>
          <span>{GRADES.map((g) => g.label).join(' / ')} 共 {LESSONS.length} 个知识点</span>
        </div>
      </div>
    </div>
  )
}
