/*
 * 轻量访问埋点：页面访问（page_view）+ 点击行为（click）。
 * 原则：sendBeacon 优先、失败静默、绝不阻塞页面；/admin 自身不计入统计。
 */

interface Payload {
  type: 'page_view' | 'click' | 'interact'
  path: string
  target?: string
}

const COLLECT_URL = '/api/v1/analytics/collect'
const SESSION_KEY = 'gw:session-id'
let started = false

function randomId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().replace(/-/g, '')
  }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`
}

function sessionId(): string {
  try {
    let id = sessionStorage.getItem(SESSION_KEY)
    if (!id || !/^[A-Za-z0-9_-]{8,64}$/.test(id)) {
      id = randomId()
      sessionStorage.setItem(SESSION_KEY, id)
    }
    return id
  } catch {
    return randomId()
  }
}

function isAdminPath(path: string): boolean {
  return path === '/admin' || path.startsWith('/admin/')
}

function send(payload: Payload): void {
  try {
    const body = JSON.stringify({
      eventId: randomId(),
      sessionId: sessionId(),
      type: payload.type,
      path: payload.path,
      referrer: document.referrer,
      title: document.title,
      target: payload.target ?? '',
    })
    if (typeof navigator.sendBeacon === 'function') {
      if (navigator.sendBeacon(COLLECT_URL, new Blob([body], { type: 'text/plain;charset=UTF-8' }))) {
        return
      }
    }
    void fetch(COLLECT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => {
      /* 离线或后端未启动时不影响官网 */
    })
  } catch {
    /* 埋点失败静默 */
  }
}

/** 路由切换时上报一次页面访问。 */
export function trackPageView(path: string): void {
  if (isAdminPath(path)) return
  send({ type: 'page_view', path })
}

/** 需要记录特定业务动作时手动调用（如实验交互）。 */
export function trackEvent(type: 'click' | 'interact', target: string, path = window.location.pathname): void {
  if (isAdminPath(path)) return
  send({ type, path, target })
}

function describe(el: Element): string {
  const tracked = el.closest('[data-track]')?.getAttribute('data-track')
  if (tracked) return tracked.slice(0, 128)
  const label = el.getAttribute('aria-label') || el.textContent?.trim() || ''
  const id = el.id ? `#${el.id}` : ''
  return `${el.tagName.toLowerCase()}${id}${label ? `:${label}` : ''}`.slice(0, 128)
}

/** 全局点击委托，只需在应用入口调用一次。 */
export function initTracker(): void {
  if (started || typeof document === 'undefined') return
  started = true
  document.addEventListener(
    'click',
    (e) => {
      const path = window.location.pathname
      if (isAdminPath(path)) return
      if (!(e.target instanceof Element)) return
      send({ type: 'click', path, target: describe(e.target) })
    },
    true,
  )
}
