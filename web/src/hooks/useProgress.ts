/*
 * 学习进度全局 store：模块级单例 + useSyncExternalStore。
 * 启动流程：localStorage 镜像立即渲染 → 拉服务端 → 双向合并回写。
 * 写操作：先更镜像与内存（UI 即时反馈），再 fire-and-forget 上报后端。
 */

import { useSyncExternalStore } from 'react'
import {
  api,
  mergeProgress,
  readMirror,
  touchMirrorProgress,
  writeMirror,
  type ProgressItem,
  type Streak,
} from '@/lib/api'
import type { Lesson } from '@/data/lessons'

interface ProgressState {
  items: ProgressItem[]
  streak: Streak
  synced: boolean
}

let state: ProgressState = { items: readMirror(), streak: { lastDate: '', days: 0 }, synced: false }
const listeners = new Set<() => void>()

function emit() {
  for (const fn of listeners) fn()
}

function setState(patch: Partial<ProgressState>) {
  state = { ...state, ...patch }
  emit()
}

let booting = false

/** 应用启动时调用一次：镜像先行，服务端随后合并。 */
export function syncProgress() {
  if (booting) return
  booting = true
  void (async () => {
    try {
      const remote = await api.getProgress()
      const merged = mergeProgress(state.items, remote.items ?? [])
      writeMirror(merged)
      setState({ items: merged, streak: remote.streak ?? state.streak, synced: true })
      // 把镜像里领先于服务端的记录补传（离线期间的学习不丢）
      const remoteMap = new Map((remote.items ?? []).map((p) => [p.lessonId, p]))
      for (const p of merged) {
        const r = remoteMap.get(p.lessonId)
        if (!r || r.status !== p.status || r.bestScore !== p.bestScore) {
          void api.putProgress(p.lessonId, p.status, p.bestScore).catch(() => undefined)
        }
      }
    } catch {
      setState({ synced: true })
    }
  })()
}

export function reportProgress(lessonId: string, status: 'learning' | 'done', score: number) {
  const items = touchMirrorProgress(lessonId, status, score)
  setState({ items })
  void api.putProgress(lessonId, status, score).then((r) => setState({ streak: r.streak })).catch(() => undefined)
}

export function reportAttempt(lessonId: string, questionId: string, chosen: number, correct: boolean) {
  void api
    .postAttempt(lessonId, questionId, chosen, correct)
    .then((r) => setState({ streak: r.streak }))
    .catch(() => undefined)
}

function subscribe(fn: () => void) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function useProgress(): ProgressState {
  return useSyncExternalStore(subscribe, () => state)
}

export function progressOf(lessonId: string): ProgressItem | undefined {
  return state.items.find((p) => p.lessonId === lessonId)
}

/** 完成度统计：按学段聚合 done 数量与总题得分。 */
export function summarize(lessons: Lesson[], items: ProgressItem[]) {
  const byGrade: Record<string, { done: number; total: number }> = {}
  for (const l of lessons) {
    if (l.status !== 'ready') continue
    const g = (byGrade[l.grade] ??= { done: 0, total: 0 })
    g.total++
    if (items.find((p) => p.lessonId === l.id)?.status === 'done') g.done++
  }
  const done = Object.values(byGrade).reduce((s, g) => s + g.done, 0)
  const total = Object.values(byGrade).reduce((s, g) => s + g.total, 0)
  return { byGrade, done, total }
}
