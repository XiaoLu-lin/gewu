import '@testing-library/jest-dom/vitest'

// jsdom 无 canvas / AudioContext，给最小桩让模块能安全加载
if (!HTMLCanvasElement.prototype.getContext) {
  HTMLCanvasElement.prototype.getContext = (() => null) as unknown as typeof HTMLCanvasElement.prototype.getContext
}
if (typeof window !== 'undefined' && !('AudioContext' in window)) {
  ;(window as unknown as Record<string, unknown>).AudioContext = class {
    state = 'suspended'
    currentTime = 0
    destination = {}
    resume() {
      return Promise.resolve()
    }
    createOscillator() {
      return {
        type: 'sine',
        frequency: { value: 0 },
        connect: () => ({ connect: () => undefined }),
        start: () => undefined,
        stop: () => undefined,
      }
    }
    createGain() {
      return {
        gain: { setValueAtTime: () => undefined, exponentialRampToValueAtTime: () => undefined },
        connect: () => undefined,
      }
    }
  } as unknown as typeof AudioContext
}
