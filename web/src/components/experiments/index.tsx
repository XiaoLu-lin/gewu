import { lazy } from 'react'
import type { ExperimentKey, Lesson } from '@/data/lessons'

const AngleLab = lazy(() => import('./AngleLab').then((module) => ({ default: module.AngleLab })))
const BalanceLab = lazy(() => import('./BalanceLab').then((module) => ({ default: module.BalanceLab })))
const CircleAngleLab = lazy(() => import('./CircleAngleLab').then((module) => ({ default: module.CircleAngleLab })))
const CircleAreaLab = lazy(() => import('./CircleAreaLab').then((module) => ({ default: module.CircleAreaLab })))
const ConeCylinderLab = lazy(() => import('./ConeCylinderLab').then((module) => ({ default: module.ConeCylinderLab })))
const CoordLab = lazy(() => import('./CoordLab').then((module) => ({ default: module.CoordLab })))
const DataLab = lazy(() => import('./DataLab').then((module) => ({ default: module.DataLab })))
const DecimalShiftLab = lazy(() => import('./DecimalShiftLab').then((module) => ({ default: module.DecimalShiftLab })))
const EquationLab = lazy(() => import('./EquationLab').then((module) => ({ default: module.EquationLab })))
const ExpLawLab = lazy(() => import('./ExpLawLab').then((module) => ({ default: module.ExpLawLab })))
const ExpLogLab = lazy(() => import('./ExpLogLab').then((module) => ({ default: module.ExpLogLab })))
const FactorLab = lazy(() => import('./FactorLab').then((module) => ({ default: module.FactorLab })))
const FractionCakeLab = lazy(() => import('./FractionCakeLab').then((module) => ({ default: module.FractionCakeLab })))
const FunctionLab = lazy(() => import('./FunctionLab').then((module) => ({ default: module.FunctionLab })))
const GraphTransformLab = lazy(() => import('./GraphTransformLab').then((module) => ({ default: module.GraphTransformLab })))
const HyperbolaLab = lazy(() => import('./HyperbolaLab').then((module) => ({ default: module.HyperbolaLab })))
const LinearLab = lazy(() => import('./LinearLab').then((module) => ({ default: module.LinearLab })))
const MeetingLab = lazy(() => import('./MeetingLab').then((module) => ({ default: module.MeetingLab })))
const MirrorLab = lazy(() => import('./MirrorLab').then((module) => ({ default: module.MirrorLab })))
const MultFormulaLab = lazy(() => import('./MultFormulaLab').then((module) => ({ default: module.MultFormulaLab })))
const NumberLineLab = lazy(() => import('./NumberLineLab').then((module) => ({ default: module.NumberLineLab })))
const ParallelogramLab = lazy(() => import('./ParallelogramLab').then((module) => ({ default: module.ParallelogramLab })))
const ProbLab = lazy(() => import('./ProbLab').then((module) => ({ default: module.ProbLab })))
const PythagoreanLab = lazy(() => import('./PythagoreanLab').then((module) => ({ default: module.PythagoreanLab })))
const QuadFamilyLab = lazy(() => import('./QuadFamilyLab').then((module) => ({ default: module.QuadFamilyLab })))
const RadicalLab = lazy(() => import('./RadicalLab').then((module) => ({ default: module.RadicalLab })))
const RootsLab = lazy(() => import('./RootsLab').then((module) => ({ default: module.RootsLab })))
const RotateLab = lazy(() => import('./RotateLab').then((module) => ({ default: module.RotateLab })))
const SequenceLab = lazy(() => import('./SequenceLab').then((module) => ({ default: module.SequenceLab })))
const TangentLab = lazy(() => import('./TangentLab').then((module) => ({ default: module.TangentLab })))
const ThreeViewLab = lazy(() => import('./ThreeViewLab').then((module) => ({ default: module.ThreeViewLab })))
const TrigLab = lazy(() => import('./TrigLab').then((module) => ({ default: module.TrigLab })))
const UnitCircleLab = lazy(() => import('./UnitCircleLab').then((module) => ({ default: module.UnitCircleLab })))
const SetOpsLab = lazy(() => import('./SetOpsLab').then((module) => ({ default: module.SetOpsLab })))
const QuadIneqLab = lazy(() => import('./QuadIneqLab').then((module) => ({ default: module.QuadIneqLab })))
const FuncPropsLab = lazy(() => import('./FuncPropsLab').then((module) => ({ default: module.FuncPropsLab })))

/** 实验注册表：知识点数据只声明 experiment key，页面按 key 取组件。 */
export function LessonExperiment({ lesson, demo }: { lesson: Lesson; demo: boolean }) {
  switch (lesson.experiment as ExperimentKey) {
    case 'function':
      return <FunctionLab demo={demo} />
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
    case 'explaw':
      return <ExpLawLab />
    case 'multformula':
      return <MultFormulaLab />
    case 'equation':
      return <EquationLab />
    case 'angle':
      return <AngleLab />
    case 'coord':
      return <CoordLab />
    case 'radical':
      return <RadicalLab />
    case 'factor':
      return <FactorLab />
    case 'quadfamily':
      return <QuadFamilyLab />
    case 'data':
      return <DataLab />
    case 'roots':
      return <RootsLab />
    case 'trig':
      return <TrigLab />
    case 'circleangle':
      return <CircleAngleLab demo={demo} />
    case 'prob':
      return <ProbLab demo={demo} />
    case 'setops':
      return <SetOpsLab />
    case 'quadineq':
      return <QuadIneqLab />
    case 'funcprops':
      return <FuncPropsLab />
    default:
      return null
  }
}
