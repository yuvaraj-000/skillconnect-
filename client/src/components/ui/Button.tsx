import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { motion } from 'framer-motion'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Magnetic, useRipple } from './Interactive'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'outline' | 'danger' | 'success' | 'soft' | 'glass'
export type ButtonSize = 'sm' | 'md' | 'lg' | 'xl' | 'icon'

/**
 * On a dark canvas, elevation reads through light: an inner top-edge highlight
 * plus an outer glow. Drop shadows alone disappear.
 */
const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'bg-brand-gradient text-white shadow-halo [background-size:200%_200%] hover:[background-position:100%_50%] hover:shadow-halo-lg',
  secondary: 'bg-white text-void-950 shadow-bevel hover:bg-haze-100',
  outline:
    'border border-white/[0.14] bg-white/[0.04] text-haze-100 backdrop-blur-xl hover:border-white/[0.28] hover:bg-white/[0.08] hover:text-white',
  glass: 'border border-white/[0.10] bg-white/[0.05] text-white backdrop-blur-2xl shadow-glass hover:bg-white/[0.09]',
  ghost: 'text-haze-300 hover:bg-white/[0.06] hover:text-white',
  soft: 'border border-brand-400/25 bg-brand-500/12 text-brand-200 hover:bg-brand-500/20 hover:text-white',
  danger: 'bg-signal-alert/90 text-white shadow-[0_8px_32px_-8px_rgba(255,92,108,0.5)] hover:bg-signal-alert',
  success: 'bg-signal-live/90 text-void-950 shadow-[0_8px_32px_-8px_rgba(62,229,148,0.5)] hover:bg-signal-live',
}

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-9 px-4 text-[13px] gap-1.5 rounded-xl',
  md: 'h-11 px-5 text-sm gap-2 rounded-2xl',
  lg: 'h-12 px-6 text-[15px] gap-2 rounded-2xl',
  xl: 'h-[3.75rem] px-9 text-[15px] gap-2.5 rounded-2xl tracking-tight',
  icon: 'h-10 w-10 rounded-xl',
}

const BASE =
  'relative isolate inline-flex select-none items-center justify-center overflow-hidden font-medium tracking-tight ' +
  'transition-[background,border-color,box-shadow,transform,color] duration-500 ease-cinema ' +
  'disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]'

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  loadingText?: string
  fullWidth?: boolean
  leftIcon?: ReactNode
  rightIcon?: ReactNode
  /** Cursor attraction. Off inside dense UI where it would feel jittery. */
  magnetic?: boolean
  children?: ReactNode
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading,
    loadingText,
    fullWidth,
    leftIcon,
    rightIcon,
    magnetic = false,
    className,
    children,
    disabled,
    onClick,
    ...props
  },
  ref,
) {
  const ripple = useRipple()

  const button = (
    <button
      ref={ref}
      disabled={disabled || loading}
      onClick={(event) => {
        ripple.spawn(event)
        onClick?.(event)
      }}
      className={cn(BASE, VARIANTS[variant], SIZES[size], fullWidth && 'w-full', className)}
      {...props}
    >
      {/* travelling sheen on the primary CTA */}
      {variant === 'primary' && (
        <span aria-hidden className="pointer-events-none absolute inset-0 -translate-x-full bg-shimmer transition-transform duration-1000 ease-cinema group-hover:translate-x-full" />
      )}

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

      {ripple.element}
    </button>
  )

  if (!magnetic || disabled || loading) return button
  return (
    <Magnetic className={fullWidth ? 'w-full' : undefined} strength={0.28} radius={70}>
      {button}
    </Magnetic>
  )
})

/** Button-styled router link so CTAs look identical whether they navigate or act. */
export function LinkButton({
  to,
  params,
  search,
  hash,
  variant = 'primary',
  size = 'md',
  fullWidth,
  leftIcon,
  rightIcon,
  magnetic = false,
  className,
  children,
  onClick,
}: {
  to: string
  params?: Record<string, string>
  search?: Record<string, unknown>
  hash?: string
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
  leftIcon?: ReactNode
  rightIcon?: ReactNode
  magnetic?: boolean
  className?: string
  children: ReactNode
  onClick?: () => void
}) {
  const link = (
    <Link
      // The route tree is generated at runtime; string paths keep call sites simple.
      to={to as never}
      params={params as never}
      search={search as never}
      hash={hash}
      onClick={onClick}
      className={cn('group', BASE, VARIANTS[variant], SIZES[size], fullWidth && 'w-full', className)}
    >
      {variant === 'primary' && (
        <span aria-hidden className="pointer-events-none absolute inset-0 -translate-x-full bg-shimmer transition-transform duration-1000 ease-cinema group-hover:translate-x-full" />
      )}
      {leftIcon}
      {children}
      {rightIcon}
    </Link>
  )

  if (!magnetic) return link
  return (
    <Magnetic className={fullWidth ? 'w-full' : undefined} strength={0.28} radius={70}>
      {link}
    </Magnetic>
  )
}

/** Hero CTA: magnetic, with a soft bloom bed underneath the button itself. */
export function GlowButton({ children, className, ...props }: ButtonProps) {
  return (
    <Magnetic strength={0.3} radius={100}>
      <span className="relative inline-flex">
        <motion.span
          aria-hidden
          className="absolute -inset-2 -z-10 rounded-3xl bg-brand-gradient opacity-45 blur-2xl"
          animate={{ opacity: [0.35, 0.6, 0.35], scale: [1, 1.06, 1] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        />
        <Button className={cn('group', className)} {...props}>
          {children}
        </Button>
      </span>
    </Magnetic>
  )
}

/* Kept for existing call sites. */
export const PulseButton = GlowButton
