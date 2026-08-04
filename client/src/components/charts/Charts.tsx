import { useId, useMemo, useState, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

/**
 * Small hand-rolled SVG charts.
 *
 * A charting library would be heavier than the whole admin section, and drawing
 * these directly keeps full control of the entrance animations and the palette.
 */

const PALETTE = ['#4a68f5', '#8b5cf6', '#0ea5e9', '#10b981', '#f59e0b', '#f43f5e']
const EASE = [0.22, 1, 0.36, 1] as const

export function ChartCard({
  title,
  subtitle,
  children,
  action,
  className,
  delay = 0,
}: {
  title: string
  subtitle?: string
  children: ReactNode
  action?: ReactNode
  className?: string
  delay?: number
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: EASE }}
      className={cn('rounded-3xl border border-ink-100 bg-white p-5 shadow-soft sm:p-6', className)}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-[15.5px] font-bold text-ink-900">{title}</h2>
          {subtitle && <p className="mt-0.5 text-[12.5px] text-ink-500">{subtitle}</p>}
        </div>
        {action}
      </div>
      <div className="mt-5">{children}</div>
    </motion.section>
  )
}

/* --------------------------------- bar chart -------------------------------- */

export function BarChart({
  data,
  height = 220,
  formatValue = (value: number) => String(value),
}: {
  data: Array<{ label: string; value: number; secondary?: number }>
  height?: number
  formatValue?: (value: number) => string
}) {
  const [hovered, setHovered] = useState<number | null>(null)
  const max = Math.max(...data.map((row) => Math.max(row.value, row.secondary ?? 0)), 1)

  return (
    <div>
      <div className="flex items-end gap-2 sm:gap-3" style={{ height }}>
        {data.map((row, index) => {
          const primaryHeight = (row.value / max) * 100
          const secondaryHeight = row.secondary !== undefined ? (row.secondary / max) * 100 : null
          const active = hovered === index

          return (
            <div
              key={row.label}
              className="group flex h-full flex-1 flex-col justify-end gap-1"
              onMouseEnter={() => setHovered(index)}
              onMouseLeave={() => setHovered(null)}
            >
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: active ? 1 : 0 }}
                className="text-center text-[11px] font-bold text-ink-900"
              >
                {formatValue(row.value)}
              </motion.span>

              <div className="flex flex-1 items-end gap-1">
                <motion.div
                  className="w-full rounded-t-lg bg-gradient-to-t from-brand-500 to-violetish-500"
                  initial={{ height: 0 }}
                  animate={{ height: `${primaryHeight}%`, opacity: hovered === null || active ? 1 : 0.45 }}
                  transition={{ duration: 0.8, delay: index * 0.08, ease: EASE }}
                  title={`${row.label}: ${formatValue(row.value)}`}
                />
                {secondaryHeight !== null && (
                  <motion.div
                    className="w-full rounded-t-lg bg-emerald-400/70"
                    initial={{ height: 0 }}
                    animate={{ height: `${secondaryHeight}%`, opacity: hovered === null || active ? 1 : 0.45 }}
                    transition={{ duration: 0.8, delay: index * 0.08 + 0.1, ease: EASE }}
                    title={`${row.label} completed: ${formatValue(row.secondary ?? 0)}`}
                  />
                )}
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-2 flex gap-2 sm:gap-3">
        {data.map((row) => (
          <p key={row.label} className="flex-1 truncate text-center text-[11px] font-semibold text-ink-500">
            {row.label}
          </p>
        ))}
      </div>
    </div>
  )
}

/* -------------------------------- line chart -------------------------------- */

export function LineChart({
  series,
  height = 220,
}: {
  series: Array<{ name: string; points: number[]; color?: string }>
  labels?: string[]
  height?: number
}) {
  const gradientId = useId()
  const width = 560
  const padding = { top: 16, right: 12, bottom: 24, left: 12 }
  const innerWidth = width - padding.left - padding.right
  const innerHeight = height - padding.top - padding.bottom

  const max = Math.max(...series.flatMap((row) => row.points), 1)
  const count = Math.max(...series.map((row) => row.points.length), 2)

  const pathFor = (points: number[]) =>
    points
      .map((value, index) => {
        const x = padding.left + (index / (count - 1)) * innerWidth
        const y = padding.top + innerHeight - (value / max) * innerHeight
        return `${index === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`
      })
      .join(' ')

  const areaFor = (points: number[]) =>
    `${pathFor(points)} L ${padding.left + innerWidth} ${padding.top + innerHeight} L ${padding.left} ${padding.top + innerHeight} Z`

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label="Trend over the last six months">
      <defs>
        <linearGradient id={`${gradientId}-fill`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4a68f5" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#4a68f5" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* horizontal guides */}
      {[0, 0.25, 0.5, 0.75, 1].map((ratio) => (
        <line
          key={ratio}
          x1={padding.left}
          x2={padding.left + innerWidth}
          y1={padding.top + innerHeight * ratio}
          y2={padding.top + innerHeight * ratio}
          stroke="#eef0f4"
          strokeWidth="1"
        />
      ))}

      {series.map((row, seriesIndex) => (
        <g key={row.name}>
          {seriesIndex === 0 && (
            <motion.path
              d={areaFor(row.points)}
              fill={`url(#${gradientId}-fill)`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.5 }}
            />
          )}
          <motion.path
            d={pathFor(row.points)}
            fill="none"
            stroke={row.color ?? PALETTE[seriesIndex % PALETTE.length]}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.2, delay: seriesIndex * 0.2, ease: EASE }}
          />
          {row.points.map((value, index) => {
            const x = padding.left + (index / (count - 1)) * innerWidth
            const y = padding.top + innerHeight - (value / max) * innerHeight
            return (
              <motion.circle
                key={index}
                cx={x}
                cy={y}
                r="3.5"
                fill="white"
                stroke={row.color ?? PALETTE[seriesIndex % PALETTE.length]}
                strokeWidth="2.5"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.7 + index * 0.06, type: 'spring', stiffness: 400, damping: 20 }}
                style={{ transformOrigin: `${x}px ${y}px` }}
              >
                <title>{`${row.name}: ${value}`}</title>
              </motion.circle>
            )
          })}
        </g>
      ))}
    </svg>
  )
}

/* -------------------------------- donut chart ------------------------------- */

export function DonutChart({
  data,
  size = 200,
  thickness = 26,
  centerLabel,
  centerValue,
}: {
  data: Array<{ label: string; value: number; color?: string }>
  size?: number
  thickness?: number
  centerLabel?: string
  centerValue?: string
}) {
  const total = data.reduce((sum, row) => sum + row.value, 0) || 1
  const radius = (size - thickness) / 2
  const circumference = 2 * Math.PI * radius

  const segments = useMemo(() => {
    let offset = 0
    return data.map((row, index) => {
      const fraction = row.value / total
      const segment = { ...row, fraction, offset, color: row.color ?? PALETTE[index % PALETTE.length] }
      offset += fraction
      return segment
    })
  }, [data, total])

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:gap-7">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90" role="img" aria-label="Distribution">
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#eef0f4" strokeWidth={thickness} />
          {segments.map((segment, index) => (
            <motion.circle
              key={segment.label}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={segment.color}
              strokeWidth={thickness}
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: circumference * (1 - segment.fraction) }}
              transition={{ duration: 1, delay: index * 0.12, ease: EASE }}
              style={{ transform: `rotate(${segment.offset * 360}deg)`, transformOrigin: 'center' }}
            >
              <title>{`${segment.label}: ${segment.value}`}</title>
            </motion.circle>
          ))}
        </svg>

        {(centerValue || centerLabel) && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            className="absolute inset-0 grid place-items-center text-center"
          >
            <div>
              <p className="text-2xl font-extrabold text-ink-900">{centerValue}</p>
              <p className="text-[11.5px] text-ink-500">{centerLabel}</p>
            </div>
          </motion.div>
        )}
      </div>

      <ul className="w-full space-y-2">
        {segments.map((segment, index) => (
          <motion.li
            key={segment.label}
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.25 + index * 0.08 }}
            className="flex items-center gap-2.5 text-[13px]"
          >
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: segment.color }} />
            <span className="min-w-0 flex-1 truncate text-ink-600">{segment.label}</span>
            <span className="font-bold text-ink-900">{segment.value}</span>
            <span className="w-10 text-right text-[11.5px] text-ink-400">{Math.round(segment.fraction * 100)}%</span>
          </motion.li>
        ))}
      </ul>
    </div>
  )
}

/* --------------------------------- sparkline -------------------------------- */

export function Sparkline({ points, color = '#4a68f5', className }: { points: number[]; color?: string; className?: string }) {
  const max = Math.max(...points, 1)
  const path = points
    .map((value, index) => `${index === 0 ? 'M' : 'L'} ${(index / (points.length - 1)) * 100} ${28 - (value / max) * 24}`)
    .join(' ')

  return (
    <svg viewBox="0 0 100 32" preserveAspectRatio="none" className={cn('h-8 w-full', className)} aria-hidden>
      <motion.path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.1, ease: EASE }}
      />
    </svg>
  )
}
