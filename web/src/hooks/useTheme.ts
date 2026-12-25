/*
 * 深色模式：localStorage 记忆优先，其次跟随系统 prefers-color-scheme。
 * 通过 <html class="dark"> 生效，token 全部在 index.css .dark 块。
 */

import { useSyncExternalStore } from 'react'

const KEY = 'gw:theme'
const listeners = new Set<() => void>()
let dark = false

function systemDark(): boolean {
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false
}

function apply() {
  document.documentElement.classList.toggle('dark', dark)
}

export function initTheme() {
  let saved: string | null = null
  try {
    saved = localStorage.getItem(KEY)
  } catch {
    /* ignore */
  }
  dark = saved ? saved === 'dark' : systemDark()
  apply()
  window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    let pref: string | null = null
    try {
      pref = localStorage.getItem(KEY)
    } catch {
      /* ignore */
    }
    if (!pref) {
      dark = e.matches
      apply()
      for (const fn of listeners) fn()
    }
  })
}

export function toggleTheme() {
  dark = !dark
  apply()
  try {
    localStorage.setItem(KEY, dark ? 'dark' : 'light')
  } catch {
    /* ignore */
  }
  for (const fn of listeners) fn()
}

function subscribe(fn: () => void) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function useTheme(): { dark: boolean; toggle: () => void } {
  const value = useSyncExternalStore(subscribe, () => dark)
  return { dark: value, toggle: toggleTheme }
}
