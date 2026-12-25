import { describe, expect, it } from 'vitest'
import { fmtFormula, fmtNum, snap, vertexOf, clamp } from './math'

describe('fmtNum', () => {
  it('去浮点尾差并把 -0 归一', () => {
    expect(fmtNum(0.1 + 0.2)).toBe('0.3')
    expect(fmtNum(-0)).toBe('0')
    expect(fmtNum(2.5)).toBe('2.5')
  })
})

describe('vertexOf', () => {
  it('y = x² − 4x + 3 顶点为 (2, −1)', () => {
    expect(vertexOf(1, -4, 3)).toEqual({ x: 2, y: -1 })
  })
  it('a = 0 退化为直线返回 null', () => {
    expect(vertexOf(0, 2, 1)).toBeNull()
  })
})

describe('fmtFormula', () => {
  it('省略零项、系数 1 只留变量', () => {
    expect(fmtFormula(1, 0, -3)).toBe('y = x² − 3')
    expect(fmtFormula(-1, 1, 0)).toBe('y = −x² + x')
    expect(fmtFormula(0, 0, 0)).toBe('y = 0')
    expect(fmtFormula(2, -1.5, 3)).toBe('y = 2x² − 1.5x + 3')
  })
})

describe('snap / clamp', () => {
  it('数轴取整到 0.5 并限制在范围内', () => {
    expect(snap(2.26, 0.5)).toBe(2.5)
    expect(snap(-3.9, 0.5)).toBe(-4)
    expect(clamp(9, -4, 4)).toBe(4)
  })
})
