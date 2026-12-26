import { writeFile } from 'node:fs/promises'
import { LESSONS } from '../src/data/lessons.ts'

const catalog = LESSONS.map(({ id, grade, title, tagline, glyph, difficulty, status, quizzes }) => ({
  id, grade, title, tagline, glyph, difficulty, status, quizzes,
}))
await writeFile(new URL('../../server/data/lessons.json', import.meta.url), JSON.stringify(catalog, null, 2) + '\n')
