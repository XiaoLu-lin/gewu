import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

/**
 * 按钮：胶囊形制沿用 ai-tools 的定制思路，另加两个品牌变体——
 * hero 主行动（gradient）与学段切换（seg，配合 data-active 表示选中）。
 */
const buttonVariants = cva(
  'inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap font-medium transition-all outline-none select-none disabled:cursor-not-allowed disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-ring/40 active:scale-[0.97]',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground shadow-sm hover:brightness-105',
        outline:
          'border border-border bg-card text-text-2 hover:border-primary/40 hover:text-foreground',
        ghost: 'text-text-3 hover:bg-muted hover:text-foreground',
        soft: 'border border-primary/20 bg-primary/5 text-primary hover:bg-primary/10',
        destructive: 'bg-destructive text-white hover:bg-destructive/90',
        gradient:
          'text-white shadow-[0_8px_20px_-6px_color-mix(in_srgb,var(--primary)_55%,transparent)] [background:linear-gradient(100deg,var(--gw-grape),var(--gw-coral))] hover:shadow-[0_10px_24px_-6px_color-mix(in_srgb,var(--primary)_65%,transparent)]',
      },
      size: {
        none: '',
        xs: 'h-8 rounded-full px-2 text-xs sm:h-6',
        sm: 'h-10 rounded-full px-3 text-xs sm:h-7',
        default: 'h-10 rounded-full px-4 text-sm sm:h-9',
        lg: 'h-11 rounded-full px-6 text-[15px]',
        icon: 'size-10 rounded-full sm:size-8',
      },
    },
    defaultVariants: { variant: 'outline', size: 'default' },
  },
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : 'button'
  return (
    <Comp data-slot="button" className={cn(buttonVariants({ variant, size }), className)} {...props} />
  )
}

export { Button, buttonVariants }
