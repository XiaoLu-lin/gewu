import { BalanceLab } from './BalanceLab'
import { CircleAreaLab } from './CircleAreaLab'
import { ConeCylinderLab } from './ConeCylinderLab'
import { DecimalShiftLab } from './DecimalShiftLab'
import { ExpLogLab } from './ExpLogLab'
import { FunctionLab } from './FunctionLab'
import { FractionCakeLab } from './FractionCakeLab'
import { GraphTransformLab } from './GraphTransformLab'
import { HyperbolaLab } from './HyperbolaLab'
import { LinearLab } from './LinearLab'
import { MeetingLab } from './MeetingLab'
import { MirrorLab } from './MirrorLab'
import { NumberLineLab } from './NumberLineLab'
import { ParallelogramLab } from './ParallelogramLab'
import { PythagoreanLab } from './PythagoreanLab'
import { RotateLab } from './RotateLab'
import { SequenceLab } from './SequenceLab'
import { TangentLab } from './TangentLab'
import { ThreeViewLab } from './ThreeViewLab'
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
    case 'fraction':
      return <FractionCakeLab />
    case 'mirror':
      return <MirrorLab />
    case 'circlearea':
      return <CircleAreaLab />
    case 'decimal':
      return <DecimalShiftLab />
    case 'parallelogram':
      return <ParallelogramLab />
    case 'cylcone':
      return <ConeCylinderLab />
    case 'meeting':
      return <MeetingLab />
    case 'threeview':
      return <ThreeViewLab />
    case 'balance':
      return <BalanceLab />
    case 'linear':
      return <LinearLab />
    case 'pythagorean':
      return <PythagoreanLab />
    case 'graphtransform':
      return <GraphTransformLab />
    case 'sequence':
      return <SequenceLab />
    case 'tangent':
      return <TangentLab />
    case 'explog':
      return <ExpLogLab />
    default:
      return null
  }
}

export { FunctionLab } from './FunctionLab'
export { NumberLineLab } from './NumberLineLab'
export { HyperbolaLab } from './HyperbolaLab'
export { RotateLab } from './RotateLab'
export { UnitCircleLab } from './UnitCircleLab'
export { FractionCakeLab } from './FractionCakeLab'
export { MirrorLab } from './MirrorLab'
export { CircleAreaLab } from './CircleAreaLab'
export { DecimalShiftLab } from './DecimalShiftLab'
export { ParallelogramLab } from './ParallelogramLab'
export { ConeCylinderLab } from './ConeCylinderLab'
export { MeetingLab } from './MeetingLab'
export { ThreeViewLab } from './ThreeViewLab'
export { BalanceLab } from './BalanceLab'
export { LinearLab } from './LinearLab'
export { PythagoreanLab } from './PythagoreanLab'
export { GraphTransformLab } from './GraphTransformLab'
export { SequenceLab } from './SequenceLab'
export { TangentLab } from './TangentLab'
export { ExpLogLab } from './ExpLogLab'
export { QuizCard } from './QuizCard'
