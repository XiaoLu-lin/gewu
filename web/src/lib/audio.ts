/*
 * 音效引擎：与讲义项目同一套做法。
 * - AudioContext 懒创建；suspended 时先 resume 再排音，避免首批音效被冻结时钟吞掉。
 * - 全局 muted 状态用微型订阅store，React 侧经 useSyncExternalStore 读取。
 */

let actx: AudioContext | null = null
let muted = false
const listeners = new Set<() => void>()

try {
  if (localStorage.getItem('gewu-muted') === '1') muted = true
} catch {
  // 禁用存储时保持默认开声
}

function ensureCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const AC =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  if (!actx) actx = new AC()
  return actx
}

function tone(freq: number, dur: number, type: OscillatorType, vol: number) {
  const ac = ensureCtx()
  if (!ac) return
  const osc = ac.createOscillator()
  const gain = ac.createGain()
  osc.type = type
  osc.frequency.value = freq
  gain.gain.setValueAtTime(vol, ac.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur)
  osc.connect(gain)
  gain.connect(ac.destination)
  osc.start()
  osc.stop(ac.currentTime + dur + 0.02)
}

let unlocked = false

/**
 * iOS Safari 要求 AudioContext 的创建、resume 与音频节点排程都发生在
 * 用户手势的同步调用栈内。触屏在手指抬起时尝试解锁音频通道。
 */
export function unlockAudio(): void {
  if (unlocked || typeof window === 'undefined') return
  const events: (keyof WindowEventMap)[] = ['pointerdown', 'pointerup', 'touchend', 'keydown']
  const finish = (ac: AudioContext) => {
    if (ac.state !== 'running') return
    unlocked = true
    events.forEach((e) => window.removeEventListener(e, handler, true))
  }
  const handler = (event: Event) => {
    if (typeof PointerEvent !== 'undefined' && event instanceof PointerEvent) {
      const isActivation = (event.type === 'pointerdown') === (event.pointerType === 'mouse')
      if (!isActivation) return
    }
    try {
      const ac = ensureCtx()
      if (!ac) return
      if (ac.state !== 'running') {
        void ac.resume().then(() => finish(ac)).catch(() => {
          // 保留监听，等下一次用户手势重试。
        })
        const osc = ac.createOscillator()
        const gain = ac.createGain()
        gain.gain.value = 0.0001
        osc.connect(gain)
        gain.connect(ac.destination)
        osc.start()
        osc.stop(ac.currentTime + 0.001)
      }
      finish(ac)
    } catch {
      // 解锁失败时静默降级
    }
  }
  events.forEach((e) => window.addEventListener(e, handler, true))
}

export function beep(
  freq: number,
  dur = 0.07,
  type: OscillatorType = 'sine',
  vol = 0.1,
) {
  if (muted) return
  try {
    const ac = ensureCtx()
    if (!ac) return
    // 不把 tone() 放进 resume().then()：异步回调会脱离 iOS 的手势上下文
    if (ac.state !== 'running') {
      void ac.resume().catch(() => {
        // 音频恢复失败时静默降级。
      })
    }
    tone(freq, dur, type, vol)
  } catch {
    // 音频不可用时静默降级
  }
}

let lastScrub = 0

export const snd = {
  click: () => beep(520, 0.05, 'triangle', 0.06),
  pick: () => beep(440, 0.05, 'sine', 0.07),
  tick: () => beep(660, 0.03, 'sine', 0.05),
  ok: () => beep(650, 0.07, 'sine', 0.09),
  bad: () => {
    beep(180, 0.16, 'square', 0.05)
    setTimeout(() => beep(140, 0.14, 'square', 0.045), 90)
  },
  done: () =>
    [523.25, 659.25, 783.99].forEach((f, i) =>
      setTimeout(() => beep(f, 0.13, 'triangle', 0.16), i * 95),
    ),
  // 滑杆拖动节流，避免连续触发时音爆
  scrub: (v: number) => {
    const now = performance.now()
    if (now - lastScrub < 45) return
    lastScrub = now
    beep(480 + v * 22, 0.03, 'sine', 0.05)
  },
}

export function getMuted(): boolean {
  return muted
}

export function setMuted(next: boolean) {
  muted = next
  try {
    localStorage.setItem('gewu-muted', next ? '1' : '0')
  } catch {
    // 忽略存储失败
  }
  listeners.forEach((l) => l())
}

export function subscribeMute(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
