import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { motion } from 'framer-motion'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'outline' | 'danger' | 'success' | 'soft'
export type ButtonSize = 'sm' | 'md' | 'lg' | 'xl' | 'icon'

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'bg-brand-gradient text-white shadow-glow hover:shadow-lift focus-visible:ring-brand-500 [background-size:180%_180%] hover:[background-position:100%_50%] transition-[background-position,box-shadow,transform] duration-500',
  secondary: 'bg-ink-900 text-white hover:bg-ink-800 shadow-soft',
  outline: 'border border-ink-200 bg-white text-ink-800 hover:border-brand-300 hover:bg-brand-50/60 hover:text-brand-700 shadow-sm',
  ghost: 'text-ink-600 hover:bg-ink-100 hover:text-ink-900',
  soft: 'bg-brand-50 text-brand-700 hover:bg-brand-100 border border-brand-100',
  danger: 'bg-red-500 text-white hover:bg-red-600 shadow-soft focus-visible:ring-red-500',
  success: 'bg-emerald-500 text-white hover:bg-emerald-600 shadow-soft focus-visible:ring-emerald-500',
}

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-[13px] gap-1.5 rounded-xl',
  md: 'h-11 px-5 text-sm gap-2 rounded-2xl',
  lg: 'h-12 px-6 text-[15px] gap-2 rounded-2xl',
  xl: 'h-14 px-8 text-base gap-2.5 rounded-2xl',
  icon: 'h-10 w-10 rounded-xl',
}

const BASE =
  'relative inline-flex select-none items-center justify-center font-semibold tracking-tight transition-all duration-200 ease-premium disabled:pointer-events-none disabled:opacity-55 active:scale-[0.975]'

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  loadingText?: string
  fullWidth?: boolean
  leftIcon?: ReactNode
  rightIcon?: ReactNode
  children?: ReactNode
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', loading, loadingText, fullWidth, leftIcon, rightIcon, className, children, disabled, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(BASE, VARIANTS[variant], SIZES[size], fullWidth && 'w-full', className)}
      {...props}
    >
      {loading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          <span>{loadingText ?? children}</span>
        </>
      ) : (
        <>
          {leftIcon}
          {children}
          {rightIcon}
        </>
      )}
    </button>
  )
})

/** Button-styled router link — keeps CTA styling identical across the app. */
export function LinkButton({
  to,
  params,
  search,
  variant = 'primary',
  size = 'md',
  fullWidth,
  leftIcon,
  rightIcon,
  className,
  children,
  onClick,
}: {
  to: string
  params?: Record<string, string>
  search?: Record<string, unknown>
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
  leftIcon?: ReactNode
  rightIcon?: ReactNode
  className?: string
  children: ReactNode
  onClick?: () => void
}) {
  return (
    <Link
      // The route tree is generated at runtime; string paths keep call sites simple.
      to={to as never}
      params={params as never}
      search={search as never}
      onClick={onClick}
      className={cn(BASE, VARIANTS[variant], SIZES[size], fullWidth && 'w-full', className)}
    >
      {leftIcon}
      {children}
      {rightIcon}
    </Link>
  )
}

/** Primary CTA with a soft attention pulse — used sparingly on hero surfaces. */
export function PulseButton({ children, className, ...props }: ButtonProps) {
  return (
    <motion.span
      className="relative inline-flex"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 400, damping: 22 }}
    >
      <span className="absolute inset-0 -z-10 rounded-2xl bg-brand-gradient opacity-40 blur-xl" aria-hidden />
      <Button className={className} {...props}>
        {children}
      </Button>
    </motion.span>
  )
}
