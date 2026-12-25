import { describe, expect, it } from 'vitest'
import { LESSONS, LESSON_INSIGHTS, findLesson, lessonsOfGrade } from './lessons'

describe('课程数据完整性', () => {
  it('知识点 id 全局唯一', () => {
    const ids = LESSONS.map((l) => l.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('ready 知识点必须带实验、steps 和 quizzes', () => {
    for (const l of LESSONS.filter((x) => x.status === 'ready')) {
      expect(l.experiment).toBeTruthy()
      expect(l.steps?.length).toBeGreaterThan(0)
      expect(l.quizzes?.length).toBeGreaterThan(0)
      for (const q of l.quizzes!) {
        expect(q.answer).toBeGreaterThanOrEqual(0)
        expect(q.answer).toBeLessThan(q.options.length)
      }
    }
  })

  it('题目 id 全局唯一', () => {
    const qids = LESSONS.flatMap((l) => (l.quizzes ?? []).map((q) => q.id))
    expect(new Set(qids).size).toBe(qids.length)
  })

  it('三个学段都有内容', () => {
    for (const g of ['pri', 'mid', 'hi'] as const) {
      expect(lessonsOfGrade(g).length).toBeGreaterThan(0)
    }
  })

  it('每个知识点都有公式卡与易错点', () => {
    for (const l of LESSONS) {
      const insight = LESSON_INSIGHTS[l.id]
      expect(insight, l.id).toBeDefined()
      expect(insight.formulas.length, l.id).toBeGreaterThanOrEqual(2)
      for (const f of insight.formulas) {
        expect(f.expr, l.id).toBeTruthy()
        expect(f.tip, l.id).toBeTruthy()
      }
      expect(insight.pitfall.length, l.id).toBeGreaterThan(10)
    }
  })

  it('findLesson 命中与未命中', () => {
    expect(findLesson('parabola-lab')?.title).toBe('二次函数实验台')
    expect(findLesson('nope')).toBeUndefined()
  })
})
