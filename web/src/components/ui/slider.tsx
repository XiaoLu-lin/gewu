import * as SliderPrimitive from '@radix-ui/react-slider'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

/** 单值滑块（实验参数用），thumb 按压回弹配合全局 spring 缓动。 */
function Slider({ className, 'aria-label': label, 'aria-labelledby': labelledBy, ...props }: ComponentProps<typeof SliderPrimitive.Root>) {
  const values = Array.isArray(props.value)
    ? props.value
    : Array.isArray(props.defaultValue)
      ? props.defaultValue
      : [props.min ?? 0]

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      className={cn(
        'relative flex h-8 sm:h-6 w-full cursor-pointer touch-none items-center select-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50',
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-muted">
        <SliderPrimitive.Range className="absolute h-full bg-primary" />
      </SliderPrimitive.Track>
      {values.map((_, i) => (
        <SliderPrimitive.Thumb
          key={i}
          aria-label={label}
          aria-labelledby={labelledBy}
          className="relative z-10 block size-4.5 shrink-0 cursor-grab rounded-full active:cursor-grabbing data-[disabled]:cursor-not-allowed border-2 border-primary bg-card shadow-sm transition-transform ease-[var(--ease-spring)] hover:scale-115 focus-visible:ring-2 focus-visible:ring-ring/40 active:scale-95"
        />
      ))}
    </SliderPrimitive.Root>
  )
}

export { Slider }
