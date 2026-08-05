import { useEffect, useRef, type ClipboardEvent, type KeyboardEvent } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

/**
 * Six-box OTP entry with the behaviour people expect: auto-advance, backspace
 * to the previous box, full-code paste, and numeric keypad on mobile.
 */
export function OtpInput({
  value,
  onChange,
  onComplete,
  disabled,
  error,
  length = 6,
}: {
  value: string
  onChange: (value: string) => void
  onComplete?: (value: string) => void
  disabled?: boolean
  error?: boolean
  length?: number
}) {
  const refs = useRef<Array<HTMLInputElement | null>>([])

  useEffect(() => {
    refs.current[0]?.focus()
  }, [])

  const setDigit = (index: number, digit: string) => {
    const next = value.split('')
    next[index] = digit
    const joined = next.join('').slice(0, length)
    onChange(joined)

    if (digit && index < length - 1) refs.current[index + 1]?.focus()
    if (joined.length === length && !joined.includes(' ')) onComplete?.(joined)
  }

  const onKeyDown = (index: number) => (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace' && !value[index] && index > 0) {
      refs.current[index - 1]?.focus()
    }
    if (event.key === 'ArrowLeft' && index > 0) refs.current[index - 1]?.focus()
    if (event.key === 'ArrowRight' && index < length - 1) refs.current[index + 1]?.focus()
  }

  const onPaste = (event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault()
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, length)
    if (!pasted) return
    onChange(pasted)
    refs.current[Math.min(pasted.length, length - 1)]?.focus()
    if (pasted.length === length) onComplete?.(pasted)
  }

  return (
    <div className="flex justify-center gap-2 sm:gap-3" role="group" aria-label={`Enter the ${length} digit code`}>
      {Array.from({ length }).map((_, index) => {
        const filled = Boolean(value[index])
        return (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 12, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: index * 0.05, type: 'spring', stiffness: 400, damping: 24 }}
            className="relative"
          >
            <input
              ref={(element) => {
                refs.current[index] = element
              }}
              type="text"
              inputMode="numeric"
              autoComplete={index === 0 ? 'one-time-code' : 'off'}
              maxLength={1}
              disabled={disabled}
              value={value[index] ?? ''}
              onChange={(event) => setDigit(index, event.target.value.replace(/\D/g, ''))}
              onKeyDown={onKeyDown(index)}
              onPaste={onPaste}
              aria-label={`Digit ${index + 1}`}
              className={cn(
                'h-14 w-11 rounded-2xl border-2 bg-white/[0.035] text-center text-xl font-extrabold text-white shadow-sm transition-all duration-200 sm:h-16 sm:w-14 sm:text-2xl',
                'focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/12',
                error ? 'border-signal-alert/50 bg-signal-alert/12/40' : filled ? 'border-brand-400 bg-brand-500/10' : 'border-white/[0.12]',
                disabled && 'opacity-60',
              )}
            />
            {filled && !error && (
              <motion.span
                layoutId={`otp-glow-${index}`}
                className="pointer-events-none absolute inset-0 rounded-2xl ring-2 ring-brand-400/40"
                initial={{ opacity: 0, scale: 1.15 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.25 }}
              />
            )}
          </motion.div>
        )
      })}
    </div>
  )
}
