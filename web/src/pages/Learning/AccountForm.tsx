import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { signIn } from '@/lib/learning'

export function AccountForm({ onSignedIn }: { onSignedIn: () => void }) {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const registering = mode === 'register'

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const values = new FormData(form)
    setError('')
    setBusy(true)
    try {
      await signIn(mode, String(values.get('username')), String(values.get('password')))
      form.reset()
      onSignedIn()
    } catch (error) {
      setError(error instanceof Error ? error.message : '操作失败，请重试。')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="mx-auto mt-6 w-full max-w-md rounded-2xl border border-border bg-card p-5" aria-labelledby="account-title">
      <h2 id="account-title" className="text-lg font-semibold">{registering ? '注册账号' : '登录格物'}</h2>
      <form className="mt-4 grid gap-4" onSubmit={handleSubmit}>
        <label className="grid gap-1.5 text-sm">
          用户名
          <input name="username" required minLength={3} maxLength={32} pattern="[A-Za-z0-9_]{3,32}"
            autoComplete="username" autoCapitalize="none" spellCheck={false}
            className="rounded-lg border border-border bg-background px-3 py-2 text-base focus-visible:outline-primary" />
        </label>
        <label className="grid gap-1.5 text-sm">
          密码
          <input name="password" type="password" required minLength={6} maxLength={256}
            autoComplete={registering ? 'new-password' : 'current-password'}
            className="rounded-lg border border-border bg-background px-3 py-2 text-base focus-visible:outline-primary" />
          {registering && <span className="text-xs text-text-2">至少 6 个字符。</span>}
        </label>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <Button type="submit" variant="gradient" disabled={busy}>
          {busy ? '正在提交…' : registering ? '注册并登录' : '登录'}
        </Button>
        <Button type="button" variant="ghost" disabled={busy} onClick={() => {
          setMode(registering ? 'login' : 'register')
          setError('')
        }}>
          {registering ? '已有账号，去登录' : '没有账号，去注册'}
        </Button>
      </form>
    </section>
  )
}
