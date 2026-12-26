import { useEffect, useSyncExternalStore } from 'react'
import type { Lesson } from '@/data/lessons'

type Answer = { chosen: number; correct: boolean; wrong: boolean }
type LessonRecord = { visitedAt: number; answers: Record<string, Answer> }
type LearningRecords = Record<string, LessonRecord>
type LearningResponse = { username: string; records: LearningRecords }
type LearningState = {
  username: string | null
  records: LearningRecords
  status: 'idle' | 'loading' | 'ready' | 'error'
}

const empty: LearningState = { username: null, records: {}, status: 'idle' }
const listeners = new Set<() => void>()
let state = empty
let queue: Promise<unknown> = Promise.resolve()

class RequestError extends Error {
  constructor(readonly status: number, message: string) {
    super(message)
  }
}

async function request<T>(path: string, method = 'GET', body?: object, username?: string): Promise<T> {
  let response: Response
  try {
    response = await fetch(`/api/v1/${path}`, {
      method,
      cache: 'no-store',
      credentials: 'same-origin',
      headers: {
        ...(body && { 'Content-Type': 'application/json' }),
        ...(username && { 'X-Learning-Account': username }),
      },
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error('无法连接学习服务，请检查网络后重试。')
  }

  if (!response.ok) {
    const data: { error?: string } = await response.json().catch(() => ({}))
    throw new RequestError(response.status, data.error ?? '学习服务暂不可用。')
  }
  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}

function update(next: LearningState) {
  state = next
  listeners.forEach((listener) => listener())
}

function serialize<T>(operation: () => Promise<T>) {
  const task = queue.then(operation)
  queue = task.catch(() => undefined)
  return task
}

async function fetchLearning() {
  try {
    const data = await request<LearningResponse>('learning')
    update({ ...data, status: 'ready' })
  } catch (error) {
    if (error instanceof RequestError && error.status === 401) {
      update({ ...empty, status: 'ready' })
    } else {
      update({ ...state, status: 'error' })
      throw error
    }
  }
}

export function refreshLearning() {
  return serialize(fetchLearning)
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

export function useLearning() {
  const current = useSyncExternalStore(subscribe, () => state, () => empty)
  useEffect(() => {
    if (state.status !== 'idle') return
    update({ ...empty, status: 'loading' })
    void refreshLearning().catch(() => {
      // 学习状态由重新加载入口重试，失败不会妨碍访问课程。
    })
  }, [])
  return current
}

export function signIn(mode: 'login' | 'register', username: string, password: string) {
  return serialize(async () => {
    await request(`auth/${mode}`, 'POST', { username, password })
    await fetchLearning()
    if (!state.username) throw new Error('无法保持登录，请检查浏览器是否允许此网站使用 Cookie。')
  })
}

export function signOut() {
  return serialize(async () => {
    await request('auth/logout', 'POST', {})
    update({ ...empty, status: 'ready' })
  })
}

async function saveLearning(path: string, method: string, body: object, username: string) {
  return serialize(async () => {
    if (state.username !== username) throw new Error('登录状态已变化，请重新打开课程。')
    try {
      const data = await request<LearningResponse>(path, method, body, username)
      update({ ...data, status: 'ready' })
      if (data.username !== username) throw new Error('当前浏览器已切换账号，请重新打开课程。')
      return data
    } catch (error) {
      if (error instanceof RequestError && error.status === 401) {
        update({ ...empty, status: 'ready' })
        throw new Error('登录已过期，请登录后重试。')
      }
      if (error instanceof RequestError && error.status === 409) {
        await fetchLearning()
      }
      throw error
    }
  })
}

export function visitLesson(id: string, username: string) {
  return saveLearning(`learning/lessons/${encodeURIComponent(id)}`, 'PUT', {}, username)
}

export async function saveAnswer(lessonId: string, questionId: string, chosen: number, submissionId: string, username: string) {
  const data = await saveLearning('learning/answers', 'POST', { lessonId, questionId, chosen, submissionId }, username)
  const answer = data.records[lessonId]?.answers[questionId]
  if (!answer) throw new Error('服务器未返回这道题的记录，请重试。')
  return answer.correct
}

export function lessonProgress(lesson: Lesson, record?: LessonRecord) {
  const quizzes = lesson.quizzes ?? []
  const answered = quizzes.filter((quiz) => record?.answers[quiz.id]).length
  const correct = quizzes.filter((quiz) => record?.answers[quiz.id]?.correct).length
  return { total: quizzes.length, answered, correct }
}
