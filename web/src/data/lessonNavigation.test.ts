import { describe, expect, it } from 'vitest'
import { LESSONS, findLesson } from './lessons'
import { matchesLesson, relatedLessons } from './lessonNavigation'

describe('课程导航', () => {
  it('判别式能找到二次函数实验台', () => {
    expect(matchesLesson(findLesson('parabola-lab')!, '判别式')).toBe(true)
  })

  it('等价的公式输入能找到同一个实验', () => {
    const lesson = findLesson('pythagorean')!
    expect(matchesLesson(lesson, 'a^2+b^2=c^2')).toBe(true)
    expect(matchesLesson(lesson, 'a² + b² = c²')).toBe(true)
  })

  it('每个知识点都有可进入的关联实验', () => {
    for (const lesson of LESSONS) {
      const related = relatedLessons(lesson)
      expect(related.length, lesson.id).toBeGreaterThan(0)
      expect(related.map(({ id }) => id)).not.toContain(lesson.id)
    }
  })
})
