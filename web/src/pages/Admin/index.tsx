import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, BarChart3, Eye, Lock, RefreshCw, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { findLesson } from '@/data/lessons'
import { setPageMeta } from '@/lib/pageMeta'

interface DayStat {
  date: string
  pv: number
  uv: number
}
interface PageStat {
  path: string
  pv: number
  uv: number
}
interface TypeStat {
  type: string
  count: number
}
interface LessonStat {
  path: string
  viewSessions: number
  interactSessions: number
  submitSessions: number
  completeSessions: number
}
interface Summary {
  days: number
  pv: number
  uv: number
  events: number
  today: DayStat
  daily: DayStat[]
  pages: PageStat[]
  types: TypeStat[]
  lessons?: LessonStat[]
}
interface EventItem {
  eventId: string
  visitorId: string
  type: string
  path: string
  target: string
  ua: string
  createdAt: string
}
interface EventsResp {
  items: EventItem[]
  total: number
}

const TOKEN_KEY = 'gw:admin-token'
const PAGE_SIZE = 50
const TYPE_LABEL: Record<string, string> = {
  page_view: '页面访问',
  click: '点击',
  interact: '互动',
}

function readToken(): string {
  try {
    return sessionStorage.getItem(TOKEN_KEY) ?? ''
  } catch {
    return ''
  }
}

async function apiGet<T>(path: string, token: string): Promise<T> {
  let res: Response | undefined
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      res = await fetch(path, { headers: { 'X-Admin-Token': token } })
    } catch {
      throw new Error('无法连接统计服务，请确认后端已启动')
    }
    if (res.status >= 500 && attempt < 2) continue
    break
  }
  if (!res) throw new Error('统计服务暂无响应')
  if (res.status === 401) throw new Error('管理口令无效')
  if (!res.ok) throw new Error(`查询失败（${res.status}）`)
  return (await res.json()) as T
}

/** 隐藏的统计看板：PV/UV 趋势、页面排行与最近访问日志。 */
export function Admin() {
  const [token, setToken] = useState(readToken)
  const [draft, setDraft] = useState('')
  const [days, setDays] = useState(7)
  const [type, setType] = useState('')
  const [summary, setSummary] = useState<Summary | null>(null)
  const [events, setEvents] = useState<EventItem[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(
    async (activeToken: string, append = false) => {
      setLoading(true)
      setError('')
      try {
        const [s, e] = await Promise.all([
          apiGet<Summary>(`/api/v1/analytics/summary?days=${days}`, activeToken),
          apiGet<EventsResp>(
            `/api/v1/analytics/events?limit=${PAGE_SIZE}&offset=${append ? events.length : 0}${type ? `&type=${encodeURIComponent(type)}` : ''}`,
            activeToken,
          ),
        ])
        setSummary(s)
        setEvents((prev) => (append ? [...prev, ...e.items] : e.items))
        setTotal(e.total)
      } catch (err) {
        const msg = err instanceof Error ? err.message : '加载失败'
        setError(msg)
        if (msg === '管理口令无效') {
          setToken('')
          try {
            sessionStorage.removeItem(TOKEN_KEY)
          } catch {
            /* ignore */
          }
        }
      } finally {
        setLoading(false)
      }
    },
    [days, type, events.length],
  )

  useEffect(() => {
    setPageMeta('访问统计')
  }, [])

  useEffect(() => {
    if (token) void load(token)
    // 仅在口令或筛选项变化时刷新，避免 events.length 造成循环
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, days, type])

  const unlock = (e: React.FormEvent) => {
    e.preventDefault()
    const next = draft.trim()
    if (!next) return
    try {
      sessionStorage.setItem(TOKEN_KEY, next)
    } catch {
      /* ignore */
    }
    setToken(next)
  }

  const logout = () => {
    setToken('')
    setDraft('')
    setSummary(null)
    setEvents([])
    setError('')
    try {
      sessionStorage.removeItem(TOKEN_KEY)
    } catch {
      /* ignore */
    }
  }

  if (!token) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-muted/40 px-5">
        <form
          onSubmit={unlock}
          className="w-full max-w-sm rounded-2xl border border-border bg-card p-7 shadow-sm"
        >
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-white">
              <Lock className="size-4.5" />
            </span>
            <div>
              <h1 className="font-display text-lg font-bold">格物 · 访问统计</h1>
              <p className="text-xs text-text-3">后台管理入口</p>
            </div>
          </div>
          <label className="mt-6 block text-xs font-medium text-text-2" htmlFor="admin-token">
            管理口令
          </label>
          <input
            id="admin-token"
            type="password"
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="输入 GEWU_ADMIN_TOKEN"
            className="mt-1.5 h-10 w-full rounded-xl border border-border bg-background px-3 text-base outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/10 sm:text-sm"
          />
          {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
          <Button type="submit" variant="default" className="mt-4 w-full">
            进入看板
          </Button>
          <p className="mt-4 text-center text-xs text-text-3">
            <Link to="/" className="inline-flex items-center gap-1 hover:text-primary">
              <ArrowLeft className="size-3" /> 返回官网
            </Link>
          </p>
        </form>
      </div>
    )
  }

  const maxPV = Math.max(1, ...(summary?.daily.map((d) => d.pv) ?? [1]))

  return (
    <div className="min-h-dvh bg-muted/30">
      <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5">
          <div className="flex items-center gap-2.5">
            <BarChart3 className="size-4.5 text-primary" />
            <span className="font-display text-base font-bold">格物 · 访问统计</span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => void load(token)} disabled={loading}>
              <RefreshCw className={`size-3.5 ${loading ? 'animate-spin' : ''}`} /> 刷新
            </Button>
            <Link to="/" className="inline-flex items-center py-2 text-xs text-text-3 hover:text-primary">
              返回官网
            </Link>
            <Button variant="ghost" size="xs" onClick={logout}>
              退出
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-5 py-7">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-text-2">数据概览</h2>
          <div className="flex gap-1 rounded-full border border-border bg-card p-1">
            {[7, 14, 30].map((d) => (
              <button
                key={d}
                onClick={() => setDays(d)}
                className={`rounded-full px-3 py-1 text-xs transition-colors ${
                  days === d ? 'bg-primary text-primary-foreground' : 'text-text-3 hover:text-foreground'
                }`}
              >
                近 {d} 天
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: `${days} 天 PV`, value: summary?.pv ?? 0, icon: Eye, note: '页面访问次数' },
            { label: `${days} 天 UV`, value: summary?.uv ?? 0, icon: Users, note: '独立访客数' },
            { label: '全部事件', value: summary?.events ?? 0, icon: BarChart3, note: '含点击与互动' },
            { label: '今日 PV / UV', value: `${summary?.today.pv ?? 0} / ${summary?.today.uv ?? 0}`, icon: Eye, note: '按服务器本地日期' },
          ].map((card) => (
            <div key={card.label} className="rounded-2xl border border-border bg-card p-4 shadow-sm">
              <div className="flex items-center justify-between text-xs text-text-3">
                <span>{card.label}</span>
                <card.icon className="size-4 text-primary/70" />
              </div>
              <div className="mt-2 font-display text-2xl font-bold">{card.value}</div>
              <div className="mt-1 text-[11px] text-text-3">{card.note}</div>
            </div>
          ))}
        </div>

        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <h3 className="text-sm font-semibold">按日趋势（PV / UV）</h3>
          <div className="mt-5 flex h-40 items-end gap-1.5">
            {(summary?.daily ?? []).map((d) => (
              <div key={d.date} className="group flex min-w-0 flex-1 flex-col items-center gap-1">
                <span className="text-[10px] font-mono text-text-3 opacity-0 group-hover:opacity-100">
                  {d.pv}/{d.uv}
                </span>
                <div className="flex h-28 w-full items-end justify-center">
                  <div
                    className="w-full max-w-10 rounded-t-md bg-primary/80 transition-all group-hover:bg-primary"
                    style={{ height: `${Math.max(2, (d.pv / maxPV) * 100)}%` }}
                    title={`${d.date}：PV ${d.pv}，UV ${d.uv}`}
                  />
                </div>
                <span className="w-full truncate text-center font-mono text-[10px] text-text-3">
                  {d.date.slice(5)}
                </span>
              </div>
            ))}
          </div>
        </section>

        <div className="grid gap-4 lg:grid-cols-3">
          <section className="rounded-2xl border border-border bg-card p-5 shadow-sm lg:col-span-2">
            <h3 className="text-sm font-semibold">页面排行</h3>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs text-text-3">
                  <tr className="border-b border-border">
                    <th className="py-2 font-medium">路径</th>
                    <th className="py-2 text-right font-medium">PV</th>
                    <th className="py-2 text-right font-medium">UV</th>
                  </tr>
                </thead>
                <tbody>
                  {(summary?.pages ?? []).map((p) => (
                    <tr key={p.path} className="border-b border-border/60 last:border-0">
                      <td className="py-2 font-mono text-xs text-text-2">{p.path}</td>
                      <td className="py-2 text-right font-mono">{p.pv}</td>
                      <td className="py-2 text-right font-mono text-text-2">{p.uv}</td>
                    </tr>
                  ))}
                  {!summary?.pages.length && (
                    <tr>
                      <td colSpan={3} className="py-8 text-center text-xs text-text-3">
                        暂无访问数据
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <h3 className="text-sm font-semibold">事件类型</h3>
            <div className="mt-4 space-y-3">
              {(summary?.types ?? []).map((t) => (
                <div key={t.type} className="flex items-center justify-between text-sm">
                  <span className="text-text-2">{TYPE_LABEL[t.type] ?? t.type}</span>
                  <span className="font-mono font-semibold">{t.count}</span>
                </div>
              ))}
              {!summary?.types.length && <p className="text-xs text-text-3">暂无事件</p>}
            </div>
          </section>
        </div>

        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <h3 className="text-sm font-semibold">课程参与</h3>
          <p className="mt-1 text-xs text-text-3">各列按浏览会话去重。完成小测指同次打开课程期间提交了全部题目。</p>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm">
              <thead className="border-b border-border text-xs text-text-3">
                <tr>
                  <th scope="col" className="py-2 text-left font-medium">课程</th>
                  {['打开详情', '操作实验', '提交小测', '完成小测'].map((label) => (
                    <th key={label} scope="col" className="px-2 py-2 text-right font-medium">{label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(summary?.lessons ?? []).map((lesson) => (
                  <tr key={lesson.path} className="border-b border-border/60 last:border-0">
                    <td className="py-2">{findLesson(lesson.path.slice('/lesson/'.length))?.title ?? lesson.path}</td>
                    {[lesson.viewSessions, lesson.interactSessions, lesson.submitSessions, lesson.completeSessions].map((count, index) => (
                      <td key={index} className="px-2 py-2 text-right font-mono">{count}</td>
                    ))}
                  </tr>
                ))}
                {!summary?.lessons?.length && (
                  <tr><td colSpan={5} className="py-6 text-center text-xs text-text-3">暂无课程参与数据</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">
              最近访问日志 <span className="ml-1 text-xs font-normal text-text-3">共 {total} 条</span>
            </h3>
            <div className="flex gap-1">
              {[
                { value: '', label: '全部' },
                { value: 'page_view', label: '页面访问' },
                { value: 'click', label: '点击' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setType(opt.value)}
                  className={`rounded-full px-2.5 py-1 text-xs ${
                    type === opt.value ? 'bg-primary text-primary-foreground' : 'text-text-3 hover:text-foreground'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-text-3">
                <tr className="border-b border-border">
                  <th className="py-2 font-medium">时间</th>
                  <th className="py-2 font-medium">类型</th>
                  <th className="py-2 font-medium">路径</th>
                  <th className="py-2 font-medium">动作</th>
                  <th className="py-2 font-medium">访客</th>
                  <th className="py-2 font-medium">UA</th>
                </tr>
              </thead>
              <tbody>
                {events.map((e) => (
                  <tr key={e.eventId} className="border-b border-border/60 last:border-0">
                    <td className="py-2 font-mono text-text-3">{e.createdAt.replace('T', ' ').slice(0, 19)}</td>
                    <td className="py-2">{TYPE_LABEL[e.type] ?? e.type}</td>
                    <td className="py-2 font-mono text-text-2">{e.path}</td>
                    <td className="max-w-56 truncate py-2 text-text-2" title={e.target}>
                      {e.target || '—'}
                    </td>
                    <td className="py-2 font-mono text-text-3">{e.visitorId.slice(0, 8)}</td>
                    <td className="max-w-48 truncate py-2 text-text-3" title={e.ua}>
                      {e.ua || '—'}
                    </td>
                  </tr>
                ))}
                {!events.length && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-text-3">
                      暂无日志
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {events.length < total && (
            <div className="mt-4 text-center">
              <Button variant="outline" size="sm" disabled={loading} onClick={() => void load(token, true)}>
                {loading ? '加载中…' : `加载更多（剩余 ${total - events.length} 条）`}
              </Button>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
