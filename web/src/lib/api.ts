/*
 * 后端 API 客户端：匿名设备 ID + localStorage 镜像容错。
 * 原则：所有写操作 fire-and-forget 上报，同时镜像进 localStorage；
 * 后端不可用时页面照常可用，恢复后以"更高状态/更高分数"策略合并。
 */

import type { GradeId } from '@/data/lessons'

export interface ServerLesson {
  id: string
  grade: GradeId
  title: string
  tagline: string
  glyph: string
  difficulty: number
  status: 'ready' | 'soon'
  quizzes?: ServerQuiz[]
}

export interface ServerQuiz {
  id: string
  prompt: string
  options: string[]
  answer: number
  explain: string
}

export interface ProgressItem {
  lessonId: string
  status: 'learning' | 'done'
  bestScore: number
  updatedAt: string
}

export interface Streak {
  lastDate: string
  days: number
}

export interface WrongItem {
  lessonId: string
  questionId: string
  wrongCount: number
  lastChosen: number
  updatedAt: string
  lessonTitle: string
  prompt: string
  options: string[]
  answer: number
  explain: string
}

const UID_KEY = 'gw:uid'
const MIRROR_PROGRESS = 'gw:progress-mirror'
const LAST_VISIT = 'gw:last-visit'

/** 匿名设备 ID：首访生成，之后一直复用。 */
export function deviceId(): string {
  let uid = localStorage.getItem(UID_KEY)
  if (!uid || !/^[A-Za-z0-9_-]{8,64}$/.test(uid)) {
    uid = typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 24)
      : `dev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`
    localStorage.setItem(UID_KEY, uid)
  }
  return uid
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api/v1${path}`, {
    headers: { 'Content-Type': 'application/json', 'X-User-Id': deviceId(), ...(init?.headers ?? {}) },
    ...init,
  })
  if (!res.ok) throw new Error(`API ${path} → ${res.status}`)
  return (await res.json()) as T
}

export const api = {
  searchLessons: (q: string) => request<ServerLesson[]>(`/lessons?q=${encodeURIComponent(q)}`),
  getProgress: () => request<{ items: ProgressItem[]; streak: Streak }>('/progress'),
  putProgress: (lessonId: string, status: 'learning' | 'done', score: number) =>
    request<{ ok: boolean; streak: Streak }>(`/progress/${encodeURIComponent(lessonId)}`, {
      method: 'PUT',
      body: JSON.stringify({ status, score }),
    }),
  postAttempt: (lessonId: string, questionId: string, chosen: number, correct: boolean) =>
    request<{ ok: boolean; streak: Streak }>('/quiz-attempts', {
      method: 'POST',
      body: JSON.stringify({ lessonId, questionId, chosen, correct }),
    }),
  getWrong: () => request<WrongItem[]>('/wrong-questions'),
  dismissWrong: (lessonId: string, questionId: string) =>
    request<{ ok: boolean }>(`/wrong-questions/${encodeURIComponent(lessonId)}/${encodeURIComponent(questionId)}`, {
      method: 'DELETE',
    }),
}

/* ---------- localStorage 镜像 ---------- */

export function readMirror(): ProgressItem[] {
  try {
    const raw = localStorage.getItem(MIRROR_PROGRESS)
    return raw ? (JSON.parse(raw) as ProgressItem[]) : []
  } catch {
    return []
  }
}

export function writeMirror(items: ProgressItem[]) {
  try {
    localStorage.setItem(MIRROR_PROGRESS, JSON.stringify(items))
  } catch {
    /* 隐私模式写失败不影响使用 */
  }
}

/** 合并两份进度：状态 done 优先、分数取高、时间取新。 */
export function mergeProgress(a: ProgressItem[], b: ProgressItem[]): ProgressItem[] {
  const map = new Map<string, ProgressItem>()
  for (const item of [...a, ...b]) {
    const prev = map.get(item.lessonId)
    if (!prev) {
      map.set(item.lessonId, item)
      continue
    }
    const better =
      item.status === 'done' && prev.status !== 'done'
        ? item
        : prev.status === 'done' && item.status !== 'done'
          ? prev
          : item.bestScore >= prev.bestScore
            ? item
            : prev
    map.set(item.lessonId, { ...better, updatedAt: better.updatedAt > item.updatedAt ? better.updatedAt : item.updatedAt })
  }
  return [...map.values()]
}

export function touchMirrorProgress(lessonId: string, status: 'learning' | 'done', score: number): ProgressItem[] {
  const items = readMirror()
  const prev = items.find((p) => p.lessonId === lessonId)
  const next: ProgressItem = {
    lessonId,
    status: prev?.status === 'done' || status === 'done' ? 'done' : 'learning',
    bestScore: Math.max(prev?.bestScore ?? 0, score),
    updatedAt: new Date().toISOString(),
  }
  const merged = items.filter((p) => p.lessonId !== lessonId).concat(next)
  writeMirror(merged)
  return merged
}

export function setLastVisit(lessonId: string) {
  try {
    localStorage.setItem(LAST_VISIT, lessonId)
  } catch {
    /* ignore */
  }
}

export function getLastVisit(): string | null {
  try {
    return localStorage.getItem(LAST_VISIT)
  } catch {
    return null
  }
}
