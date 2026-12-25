/* 收藏：localStorage 集合，跨标签页用 storage 事件同步。 */

import { useSyncExternalStore } from 'react'

const KEY = 'gw:favorites'
const listeners = new Set<() => void>()

function read(): string[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]') as string[]
  } catch {
    return []
  }
}

let cache: string[] = typeof window === 'undefined' ? [] : read()

function setFavs(next: string[]) {
  cache = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* ignore */
  }
  for (const fn of listeners) fn()
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) {
      cache = read()
      for (const fn of listeners) fn()
    }
  })
}

function subscribe(fn: () => void) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function useFavorites(): { favs: string[]; has: (id: string) => boolean; toggle: (id: string) => boolean } {
  const favs = useSyncExternalStore(subscribe, () => cache)
  return {
    favs,
    has: (id) => favs.includes(id),
    toggle: (id) => {
      const next = favs.includes(id) ? favs.filter((f) => f !== id) : [...favs, id]
      setFavs(next)
      return next.includes(id)
    },
  }
}
