import { GRADES, LESSON_INSIGHTS, findLesson } from './lessons'
import type { Lesson } from './lessons'

export const FEATURED_LESSONS = ['parabola-lab', 'circle-inscribed', 'probability-dice']

const SEARCH_ALIASES: Record<string, string[]> = {
  'parabola-lab': ['判别式', '抛物线', '二次函数图象', '二次函数图像'],
  'quadratic-roots': ['判别式', '求根公式'],
  'quad-ineq': ['判别式', '二次不等式'],
  'circle-inscribed': ['圆周角', '圆心角', '同弧'],
  'probability-dice': ['骰子', '频率', '大数定律'],
  'one-variable-eq': ['一次方程', '解方程'],
}

const LEARNING_PATHS = [
  ['number-detective', 'rational-line', 'coord-plane'],
  ['one-variable-eq', 'linear-function', 'parabola-lab', 'quadratic-roots', 'quad-ineq'],
  ['angle-set-square', 'circle-inscribed', 'acute-trig', 'unit-circle', 'graph-transform'],
  ['data-analysis', 'probability-dice'],
  ['shape-mirror', 'rotation-geometry', 'quad-family'],
  ['fraction-cake', 'decimal-point'],
  ['parallelogram-cut', 'circle-area', 'cylinder-cone', 'three-view'],
  ['op-laws', 'power-laws', 'mult-formula', 'factor-tiles', 'radical-sqrt'],
  ['meeting-problem', 'linear-function'],
  ['pythagorean', 'radical-sqrt', 'acute-trig'],
  ['inverse-hyperbola', 'func-props', 'exp-vs-log', 'derivative-slope'],
  ['set-ops', 'probability-dice'],
  ['sequences', 'func-props'],
]

function normalizeQuery(text: string): string {
  return text.normalize('NFKC').toLowerCase()
    .replace(/[−–—]/g, '-')
    .replace(/[\s^]/g, '')
}

export function matchesLesson(lesson: Lesson, query: string): boolean {
  const insight = LESSON_INSIGHTS[lesson.id]
  const terms = [
    lesson.title, lesson.tagline, lesson.hook, lesson.id,
    ...SEARCH_ALIASES[lesson.id] ?? [],
    ...lesson.steps?.flatMap((step) => [step.title, step.body]) ?? [],
    insight?.pitfall ?? '',
    ...insight?.formulas.flatMap((formula) => [formula.expr, formula.name, formula.tip]) ?? [],
  ]
  const search = normalizeQuery(query)
  return !search || terms.some((term) => normalizeQuery(term).includes(search))
}

export function relatedLessons(lesson: Lesson): Lesson[] {
  const neighbors = LEARNING_PATHS.flatMap((path) => {
    const index = path.indexOf(lesson.id)
    return index < 0 ? [] : [path[index + 1], path[index - 1]]
  })
  return [...new Set(neighbors.filter(Boolean))].slice(0, 3).flatMap((id) => {
    const related = id ? findLesson(id) : undefined
    return related ? [related] : []
  })
}

export function readGrade(value: string | null) {
  return GRADES.find((grade) => grade.id === value)?.id
}
