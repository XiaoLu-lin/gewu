import catalog from '../../../server/data/lessons.json'
import { expect, it } from 'vitest'
import { LESSONS } from './lessons'

it('后端课程目录与网页使用相同的课程和判分数据', () => {
  expect(catalog).toEqual(LESSONS.map(({ id, grade, title, tagline, glyph, difficulty, status, quizzes }) => ({
    id, grade, title, tagline, glyph, difficulty, status, quizzes,
  })))
})
