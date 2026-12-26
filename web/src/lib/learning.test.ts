import { afterEach, expect, it, vi } from 'vitest'
import { findLesson } from '@/data/lessons'

afterEach(() => vi.unstubAllGlobals())

it('登录后将答题提交后端，使用服务端判分', async () => {
  const lesson = findLesson('parabola-lab')!
  const quiz = lesson.quizzes![0]
  const records = { [lesson.id]: { visitedAt: 1, answers: {
    [quiz.id]: { chosen: quiz.answer, correct: true, wrong: false },
  } } }
  const mockFetch = vi.fn()
    .mockResolvedValueOnce(Response.json({ username: 'student' }))
    .mockResolvedValueOnce(Response.json({ username: 'student', records: {} }))
    .mockResolvedValueOnce(Response.json({ username: 'student', records }))
  vi.stubGlobal('fetch', mockFetch)
  const { signIn, saveAnswer } = await import('./learning')
  await signIn('login', 'student', 'example password')
  const submissionId = '1234567890abcdef1234567890abcdef'

  await expect(saveAnswer(lesson.id, quiz.id, quiz.answer, submissionId, 'student')).resolves.toBe(true)
  const [url, options] = mockFetch.mock.calls[2]
  expect(url).toBe('/api/v1/learning/answers')
  expect(options.headers['X-Learning-Account']).toBe('student')
  expect(JSON.parse(options.body)).toEqual({ lessonId: lesson.id, questionId: quiz.id, chosen: quiz.answer, submissionId })
})
