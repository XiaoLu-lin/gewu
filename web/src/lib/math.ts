/** 实验共用的纯数学工具，单独成模块便于单测。 */

export function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v))
}

export function snap(v: number, step: number): number {
  return Math.round(v / step) * step
}

/** 去掉浮点尾差，-0 归一为 0，最多两位小数。 */
export function fmtNum(v: number): string {
  const r = Math.round(v * 100) / 100
  return Object.is(r, -0) ? '0' : String(r)
}

export interface Vertex {
  x: number
  y: number
}

/** a≈0 时抛物线退化为直线，无顶点，返回 null。 */
export function vertexOf(a: number, b: number, c: number): Vertex | null {
  if (Math.abs(a) < 1e-6) return null
  const x = -b / (2 * a)
  return { x, y: c - (b * b) / (4 * a) }
}

/** 拼 "y = ax² + bx + c" 的展示串，省略系数为 0 的项、系数 1 只留变量。 */
export function fmtFormula(a: number, b: number, c: number): string {
  const term = (v: number, sym: string, first: boolean): string => {
    if (Math.abs(v) < 1e-6) return ''
    const sign = v < 0 ? '−' : first ? '' : '+'
    const abs = Math.abs(v)
    const coef = sym && Math.abs(abs - 1) < 1e-6 ? '' : fmtNum(abs)
    return `${first ? sign : ` ${sign} `}${coef}${sym}`
  }
  const parts = [term(a, 'x²', true), term(b, 'x', false), term(c, '', false)]
    .filter(Boolean)
    .join('')
  return `y = ${parts || '0'}`
}
