import { useSyncExternalStore } from 'react'
import { getMuted, setMuted, subscribeMute } from '@/lib/audio'

export { snd, unlockAudio } from '@/lib/audio'

/** 全站音效开关，跨组件同步，持久化在 localStorage。 */
export function useMuted(): boolean {
  return useSyncExternalStore(subscribeMute, getMuted, () => false)
}

export { setMuted }
