import { Toaster as Sonner, type ToasterProps } from 'sonner'

/**
 * Toast 容器——shadcn 的 Sonner 封装。
 * 本项目暂不做明暗切换 Provider，直接走亮色主题，其余与 ai-tools 一致。
 */
function Toaster({ ...props }: ToasterProps) {
  return (
    <Sonner
      theme="light"
      className="toaster group"
      richColors
      closeButton
      style={
        {
          '--width': '300px',
          '--normal-bg': 'var(--popover)',
          '--normal-text': 'var(--popover-foreground)',
          '--normal-border': 'var(--border)',
          '--error-bg': 'color-mix(in srgb, var(--destructive) 10%, white)',
          '--error-text': 'var(--destructive)',
          '--error-border': 'var(--destructive)',
          '--success-bg': 'color-mix(in srgb, var(--success) 10%, white)',
          '--success-text': 'var(--foreground)',
          '--success-border': 'var(--success)',
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }

export { toast } from 'sonner'
