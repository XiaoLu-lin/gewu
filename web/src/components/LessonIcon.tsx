import type { ReactNode } from 'react'
import type { Lesson } from '@/data/lessons'

/*
 * 统一知识点图标：17 个数学母题双色 SVG，取代跨平台表现不一致的 emoji。
 * 主线条用 currentColor（由学段色控制），重点元素用品牌珊瑚/琥珀点缀。
 */

type IconKey =
  | 'numberline'
  | 'mirror'
  | 'fraction'
  | 'circle'
  | 'area'
  | 'solid'
  | 'grid'
  | 'motion'
  | 'balance'
  | 'parabola'
  | 'hyperbola'
  | 'line'
  | 'rotate'
  | 'triangle'
  | 'algebra'
  | 'dice'
  | 'set'

const ACCENT = 'var(--gw-coral)'
const AMBER = 'var(--gw-amber)'

const PATHS: Record<IconKey, ReactNode> = {
  numberline: (
    <>
      <path d="M4 20H28M26 17l3 3-3 3" />
      <path d="M9 17v6M16 16v8M23 17v6" opacity="0.5" />
      <circle cx="16" cy="20" r="3" fill={ACCENT} stroke="none" />
    </>
  ),
  mirror: (
    <>
      <path d="M16 4v24" strokeDasharray="2.5 3" opacity="0.6" />
      <path d="M5 11h7v9H5z" />
      <path d="M27 11h-7v9h7z" opacity="0.5" />
      <circle cx="11" cy="24" r="2" fill={ACCENT} stroke="none" />
      <circle cx="21" cy="24" r="2" fill={ACCENT} stroke="none" />
    </>
  ),
  fraction: (
    <>
      <circle cx="16" cy="16" r="10" />
      <path d="M6 16h20M16 6v10" />
      <path d="M16 16h10a10 10 0 0 0-10-10z" fill={ACCENT} fillOpacity="0.28" stroke="none" />
    </>
  ),
  circle: (
    <>
      <circle cx="16" cy="16" r="10" />
      <path d="M16 16l8-6M16 16v-10" />
      <circle cx="16" cy="16" r="2" fill={ACCENT} stroke="none" />
      <path d="M16 6a10 10 0 0 1 8 4" stroke={ACCENT} strokeWidth="2.4" />
    </>
  ),
  area: (
    <>
      <path d="M5 24l6-13h16l-6 13z" />
      <path d="M11 11v13" strokeDasharray="2.5 3" opacity="0.6" />
      <circle cx="11" cy="24" r="2" fill={ACCENT} stroke="none" />
      <circle cx="27" cy="11" r="2" fill={AMBER} stroke="none" />
    </>
  ),
  solid: (
    <>
      <ellipse cx="16" cy="9" rx="9" ry="3.5" />
      <path d="M7 9v14c0 1.9 4 3.5 9 3.5s9-1.6 9-3.5V9" />
      <path d="M7 16c0 1.9 4 3.5 9 3.5s9-1.6 9-3.5" opacity="0.45" />
      <circle cx="16" cy="9" r="1.8" fill={ACCENT} stroke="none" />
    </>
  ),
  grid: (
    <>
      <path d="M6 6h20M6 13h20M6 20h20M6 27h20M6 6v21M13 6v21M20 6v21M27 6v21" opacity="0.4" />
      <rect x="7.5" y="14.5" width="4" height="11" rx="1" fill={ACCENT} stroke="none" />
      <rect x="14.5" y="8.5" width="4" height="17" rx="1" fill={AMBER} stroke="none" />
      <rect x="21.5" y="18.5" width="4" height="7" rx="1" fill="currentColor" stroke="none" />
    </>
  ),
  motion: (
    <>
      <path d="M4 16h9M28 16h-9M11 13l-3 3 3 3M21 13l3 3-3 3" />
      <path d="M16 7v18" strokeDasharray="2.5 3" opacity="0.45" />
      <circle cx="16" cy="16" r="3.2" fill={ACCENT} stroke="none" />
    </>
  ),
  balance: (
    <>
      <path d="M16 6v19M9 25h14M6 12h20" />
      <path d="M6 12l-3 7h6zM26 12l-3 7h6z" />
      <circle cx="16" cy="6" r="2" fill={ACCENT} stroke="none" />
    </>
  ),
  parabola: (
    <>
      <path d="M5 26h23M16 26V5" opacity="0.55" />
      <path d="M7 7Q16 30 25 7" />
      <circle cx="16" cy="18" r="2.4" fill={ACCENT} stroke="none" />
    </>
  ),
  hyperbola: (
    <>
      <path d="M4 16h24M16 4v24" opacity="0.55" />
      <path d="M6 6c6 2 7 6 7 10s-1 8-7 10M26 6c-6 2-7 6-7 10s1 8 7 10" />
      <circle cx="20" cy="12" r="2" fill={ACCENT} stroke="none" />
    </>
  ),
  line: (
    <>
      <path d="M5 26h23M16 26V5" opacity="0.55" />
      <path d="M6 24L26 8" />
      <path d="M20 14h6V8" strokeDasharray="2 2.5" opacity="0.7" />
      <circle cx="20" cy="14" r="2.2" fill={ACCENT} stroke="none" />
    </>
  ),
  rotate: (
    <>
      <path d="M7 22a10 10 0 1 1 17-9" />
      <path d="M24 13l-4.5-.5L22 8.5" />
      <rect x="12" y="15" width="6" height="6" rx="1" opacity="0.7" />
      <circle cx="16" cy="18" r="1.8" fill={ACCENT} stroke="none" />
    </>
  ),
  triangle: (
    <>
      <path d="M6 25h20V8z" />
      <path d="M19 25v-6h6" opacity="0.6" />
      <circle cx="6" cy="25" r="2" fill={ACCENT} stroke="none" />
    </>
  ),
  algebra: (
    <>
      <path d="M5 21l4 6 5-15h14" />
      <rect x="21" y="5" width="6" height="6" rx="1.2" fill={ACCENT} fillOpacity="0.3" />
      <circle cx="14" cy="12" r="1.8" fill={ACCENT} stroke="none" />
    </>
  ),
  dice: (
    <>
      <rect x="6" y="6" width="20" height="20" rx="4.5" />
      <circle cx="11.5" cy="11.5" r="1.6" fill="currentColor" stroke="none" />
      <circle cx="20.5" cy="11.5" r="1.6" fill="currentColor" stroke="none" />
      <circle cx="16" cy="16" r="1.8" fill={ACCENT} stroke="none" />
      <circle cx="11.5" cy="20.5" r="1.6" fill="currentColor" stroke="none" />
      <circle cx="20.5" cy="20.5" r="1.6" fill="currentColor" stroke="none" />
    </>
  ),
  set: (
    <>
      <circle cx="12.5" cy="16" r="8" />
      <circle cx="19.5" cy="16" r="8" />
      <circle cx="16" cy="16" r="2.2" fill={ACCENT} stroke="none" />
    </>
  ),
}

const ICON_MAP: Record<string, IconKey> = {
  // 小学
  'number-detective': 'numberline',
  'shape-mirror': 'mirror',
  'fraction-cake': 'fraction',
  'circle-area': 'circle',
  'decimal-point': 'numberline',
  'parallelogram-cut': 'area',
  'cylinder-cone': 'solid',
  'meeting-problem': 'motion',
  'three-view': 'grid',
  'op-laws': 'balance',
  // 初中
  'rational-line': 'numberline',
  'parabola-lab': 'parabola',
  'inverse-hyperbola': 'hyperbola',
  'rotation-geometry': 'rotate',
  'linear-function': 'line',
  pythagorean: 'triangle',
  'power-laws': 'algebra',
  'mult-formula': 'area',
  'one-variable-eq': 'balance',
  'angle-set-square': 'triangle',
  'coord-plane': 'grid',
  'radical-sqrt': 'algebra',
  'factor-tiles': 'algebra',
  'quad-family': 'area',
  'data-analysis': 'grid',
  'quadratic-roots': 'parabola',
  'acute-trig': 'triangle',
  'circle-inscribed': 'circle',
  'probability-dice': 'dice',
  // 高中
  'unit-circle': 'circle',
  'graph-transform': 'mirror',
  sequences: 'algebra',
  'derivative-slope': 'parabola',
  'exp-vs-log': 'hyperbola',
  'set-ops': 'set',
  'quad-ineq': 'parabola',
  'func-props': 'mirror',
}

/** 按知识点 id 取统一风格的数学图标；未登记的 id 回退到坐标网格。 */
export function LessonIcon({ lesson, className }: { lesson: Lesson; className?: string }) {
  const key = ICON_MAP[lesson.id] ?? 'grid'
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      {PATHS[key]}
    </svg>
  )
}
