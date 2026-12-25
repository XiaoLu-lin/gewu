/*
 * 彩带庆祝：命令式单例，不进 React 树。
 * 首次触发时挂一个全屏 pointer-events-none canvas，粒子落完自动停帧。
 */

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  rot: number
  vr: number
  w: number
  h: number
  color: string
  life: number
}

const COLORS = ['#5645d4', '#7b3ff2', '#dd5b00', '#2a9d99', '#ff64c8']

let canvas: HTMLCanvasElement | null = null
let ctx: CanvasRenderingContext2D | null = null
let particles: Particle[] = []
let raf = 0

function ensureCanvas() {
  if (canvas) return
  canvas = document.createElement('canvas')
  canvas.id = 'gewu-confetti'
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999'
  document.body.appendChild(canvas)
  ctx = canvas.getContext('2d')
}

function resize() {
  if (!canvas || !ctx) return
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = Math.floor(window.innerWidth * dpr)
  canvas.height = Math.floor(window.innerHeight * dpr)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
}

function tick() {
  if (!ctx || !canvas) return
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr)
  particles = particles.filter((p) => p.life > 0 && p.y < window.innerHeight + 30)
  for (const p of particles) {
    p.vy += 0.12
    p.vx *= 0.995
    p.x += p.vx
    p.y += p.vy
    p.rot += p.vr
    p.life -= 1
    ctx.save()
    ctx.translate(p.x, p.y)
    ctx.rotate(p.rot)
    ctx.globalAlpha = Math.min(1, p.life / 30)
    ctx.fillStyle = p.color
    ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
    ctx.restore()
  }
  if (particles.length) {
    raf = requestAnimationFrame(tick)
  } else {
    raf = 0
  }
}

/** 从页面中上部（或指定原点）喷一发彩带。 */
export function fireConfetti(originX?: number, originY?: number) {
  if (typeof document === 'undefined') return
  ensureCanvas()
  resize()
  const ox = originX ?? window.innerWidth / 2
  const oy = originY ?? window.innerHeight * 0.42
  for (let i = 0; i < 90; i++) {
    const ang = Math.random() * Math.PI * 2
    const speed = 3 + Math.random() * 7
    particles.push({
      x: ox,
      y: oy,
      vx: Math.cos(ang) * speed,
      vy: Math.sin(ang) * speed - 4,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
      w: 4 + Math.random() * 5,
      h: 8 + Math.random() * 6,
      color: COLORS[i % COLORS.length],
      life: 70 + Math.random() * 50,
    })
  }
  if (!raf) raf = requestAnimationFrame(tick)
}
