import { FunctionLab } from './FunctionLab'
import { HyperbolaLab } from './HyperbolaLab'
import { NumberLineLab } from './NumberLineLab'
import { RotateLab } from './RotateLab'
import { UnitCircleLab } from './UnitCircleLab'
import type { ExperimentKey, Lesson } from '@/data/lessons'

/** 实验注册表：知识点数据只声明 experiment key，页面按 key 取组件。 */
export function LessonExperiment({ lesson }: { lesson: Lesson }) {
  switch (lesson.experiment as ExperimentKey) {
    case 'function':
      return <FunctionLab />
    case 'numberline':
      // 小学侦探模式带任务目标，初中自由探索 + 绳子读数
      return <NumberLineLab target={lesson.id === 'number-detective' ? -2.5 : null} />
    case 'hyperbola':
      return <HyperbolaLab />
    case 'rotate':
      return <RotateLab />
    case 'unitcircle':
      return <UnitCircleLab />
    default:
      return null
  }
}

export { FunctionLab } from './FunctionLab'
export { NumberLineLab } from './NumberLineLab'
export { HyperbolaLab } from './HyperbolaLab'
export { RotateLab } from './RotateLab'
export { UnitCircleLab } from './UnitCircleLab'
export { QuizCard } from './QuizCard'
