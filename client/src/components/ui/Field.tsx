import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

interface FieldShellProps {
  label?: string
  hint?: string
  error?: string
  required?: boolean
  htmlFor?: string
  children: ReactNode
  className?: string
}

/** Shared label + error scaffolding so every form in the product matches. */
export function FieldShell({ label, hint, error, required, htmlFor, children, className }: FieldShellProps) {
  return (
    <div className={cn('w-full', className)}>
      {label && (
        <label htmlFor={htmlFor} className="sc-label">
          {label}
          {required && (
            <span className="ml-0.5 text-signal-alert" aria-hidden>
              *
            </span>
          )}
        </label>
      )}
      {children}
      <AnimatePresence mode="wait" initial={false}>
        {error ? (
          <motion.p
            key="error"
            initial={{ opacity: 0, y: -4, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -4, height: 0 }}
            transition={{ duration: 0.18 }}
            className="mt-1.5 flex items-center gap-1.5 text-[13px] font-medium text-signal-alert"
            role="alert"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden />
            {error}
          </motion.p>
        ) : hint ? (
          <motion.p key="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-1.5 text-[13px] text-haze-500">
            {hint}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  hint?: string
  error?: string
  icon?: ReactNode
  prefix?: string
  containerClassName?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, hint, error, icon, prefix, className, containerClassName, required, id, ...props },
  ref,
) {
  const generatedId = useId()
  const inputId = id ?? generatedId

  return (
    <FieldShell label={label} hint={hint} error={error} required={required} htmlFor={inputId} className={containerClassName}>
      <div className="relative">
        {icon && <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-haze-500">{icon}</span>}
        {prefix && (
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[15px] font-semibold text-haze-400">
            {prefix}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : undefined}
          className={cn('sc-input', icon && 'pl-11', prefix && 'pl-14', error && 'sc-input-error', className)}
          {...props}
        />
      </div>
    </FieldShell>
  )
})

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  hint?: string
  error?: string
  options: Array<{ value: string; label: string }>
  placeholder?: string
  containerClassName?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, hint, error, options, placeholder, className, containerClassName, required, id, ...props },
  ref,
) {
  const generatedId = useId()
  const selectId = id ?? generatedId

  return (
    <FieldShell label={label} hint={hint} error={error} required={required} htmlFor={selectId} className={containerClassName}>
      <div className="relative">
        <select
          ref={ref}
          id={selectId}
          aria-invalid={Boolean(error)}
          className={cn('sc-input appearance-none pr-11', error && 'sc-input-error', !props.value && 'text-haze-500', className)}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((option) => (
            <option key={option.value} value={option.value} className="text-white">
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-haze-500" aria-hidden />
      </div>
    </FieldShell>
  )
})

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  hint?: string
  error?: string
  containerClassName?: string
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, hint, error, className, containerClassName, required, id, ...props },
  ref,
) {
  const generatedId = useId()
  const textareaId = id ?? generatedId

  return (
    <FieldShell label={label} hint={hint} error={error} required={required} htmlFor={textareaId} className={containerClassName}>
      <textarea
        ref={ref}
        id={textareaId}
        aria-invalid={Boolean(error)}
        className={cn('sc-input min-h-[120px] resize-y leading-relaxed', error && 'sc-input-error', className)}
        {...props}
      />
    </FieldShell>
  )
})

/** Accessible pill toggle group — used for languages, filters and preferences. */
export function ChipGroup({
  options,
  value,
  onChange,
  multiple = false,
  label,
  error,
  columns,
}: {
  options: Array<{ value: string; label: string; icon?: ReactNode }>
  value: string[]
  onChange: (next: string[]) => void
  multiple?: boolean
  label?: string
  error?: string
  columns?: boolean
}) {
  const toggle = (option: string) => {
    if (!multiple) return onChange([option])
    return onChange(value.includes(option) ? value.filter((item) => item !== option) : [...value, option])
  }

  return (
    <FieldShell label={label} error={error}>
      <div className={cn('flex flex-wrap gap-2', columns && 'grid grid-cols-2 sm:grid-cols-3')} role={multiple ? 'group' : 'radiogroup'}>
        {options.map((option) => {
          const active = value.includes(option.value)
          return (
            <motion.button
              key={option.value}
              type="button"
              role={multiple ? 'checkbox' : 'radio'}
              aria-checked={active}
              onClick={() => toggle(option.value)}
              whileTap={{ scale: 0.96 }}
              className={cn(
                'inline-flex items-center justify-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-semibold transition-all duration-200',
                active
                  ? 'border-brand-500 bg-brand-500/14 text-brand-300 shadow-[0_0_0_3px_rgba(74,104,245,0.10)]'
                  : 'border-white/[0.12] bg-white/[0.035] text-haze-300 hover:border-brand-400/35 hover:bg-brand-500/08 hover:text-brand-300',
              )}
            >
              {option.icon}
              {option.label}
            </motion.button>
          )
        })}
      </div>
    </FieldShell>
  )
}
