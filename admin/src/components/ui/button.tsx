import type { ComponentProps } from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '../../lib/utils'

const buttonVariants = cva(
  'inline-flex shrink-0 items-center justify-center gap-2 rounded-[10px] border border-transparent font-semibold whitespace-nowrap transition-colors duration-150 ease-out-soft disabled:opacity-55 [&_svg]:size-[18px] [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-primary text-white hover:bg-primary-hover',
        outline: 'border-border bg-card text-foreground hover:border-border-strong hover:bg-background',
        ghost: 'text-body hover:bg-surface hover:text-foreground',
        danger: 'bg-danger text-white hover:bg-[#991B1B]',
      },
      size: {
        sm: 'min-h-8 rounded-lg px-2.5 text-[13px]',
        md: 'min-h-10 px-4 text-sm',
        lg: 'min-h-12 px-5 text-[15px]',
        icon: 'size-10 p-0',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

export function Button({ asChild = false, variant, size, className, ...props }: ComponentProps<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : 'button'
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />
}
