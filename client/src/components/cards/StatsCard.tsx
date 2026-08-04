import type { LucideIcon } from 'lucide-react'
import { motion } from 'framer-motion'
import { TrendingDown, TrendingUp } from 'lucide-react'
import { CountUp } from '@/components/ui/Motion'
import { cn } from '@/lib/utils'

export interface StatsCardProps {
  label: string
  value: number
  icon: LucideIcon
  tone?: 'brand' | 'emerald' | 'amber' | 'violet' | 'sky' | 'rose'
  prefix?: string
  suffix?: string
  decimals?: number
  trend?: { value: number; label: string }
  delay?: number
  className?: string
}

const TONES = {
  brand: { bg: 'bg-brand-50', text: 'text-brand-600', glow: 'from-brand-500/12' },
  emerald: { bg: 'bg-emerald-50', text: 'text-emerald-600', glow: 'from-emerald-500/12' },
  amber: { bg: 'bg-amber-50', text: 'text-amber-600', glow: 'from-amber-500/12' },
  violet: { bg: 'bg-violet-50', text: 'text-violet-600', glow: 'from-violet-500/12' },
  sky: { bg: 'bg-sky-50', text: 'text-sky-600', glow: 'from-sky-500/12' },
  rose: { bg: 'bg-rose-50', text: 'text-rose-600', glow: 'from-rose-500/12' },
}

export function StatsCard({
  label,
  value,
  icon: Icon,
  tone = 'brand',
  prefix,
  suffix,
  decimals,
  trend,
  delay = 0,
  className,
}: StatsCardProps) {
  const palette = TONES[tone]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4 }}
      className={cn('group relative overflow-hidden rounded-3xl border border-ink-100 bg-white p-5 shadow-soft transition-shadow hover:shadow-lift', className)}
    >
      <span className={cn('pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-gradient-to-br to-transparent opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100', palette.glow)} aria-hidden />

      <div className="flex items-start justify-between">
        <span className={cn('grid h-11 w-11 place-items-center rounded-2xl transition-transform duration-300 group-hover:scale-110', palette.bg, palette.text)}>
          <Icon className="h-5 w-5" aria-hidden />
        </span>

        {trend && (
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-bold',
              trend.value >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600',
            )}
          >
            {trend.value >= 0 ? <TrendingUp className="h-3 w-3" aria-hidden /> : <TrendingDown className="h-3 w-3" aria-hidden />}
            {Math.abs(trend.value)}%
          </span>
        )}
      </div>

      <p className="mt-4 text-[26px] font-extrabold leading-none tracking-tight text-ink-900 sm:text-3xl">
        <CountUp value={value} prefix={prefix} suffix={suffix} decimals={decimals} />
      </p>
      <p className="mt-1.5 text-[13px] font-medium text-ink-500">{label}</p>
      {trend && <p className="mt-0.5 text-[11px] text-ink-400">{trend.label}</p>}
    </motion.div>
  )
}
