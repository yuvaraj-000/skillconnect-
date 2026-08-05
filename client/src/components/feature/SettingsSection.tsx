import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'

/** Shared card used by the customer, worker and admin settings screens. */
export function SettingsSection({
  icon: Icon,
  title,
  description,
  children,
  delay = 0,
}: {
  icon: LucideIcon
  title: string
  description?: string
  children: ReactNode
  delay?: number
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      className="sc-glass p-5 sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-brand-500/14 text-brand-300">
          <Icon className="h-4 w-4" aria-hidden />
        </span>
        <div className="min-w-0">
          <h2 className="text-[16px] font-bold text-white">{title}</h2>
          {description && <p className="mt-0.5 text-[13px] text-haze-400">{description}</p>}
        </div>
      </div>

      <div className="mt-5 divide-y divide-white/[0.06]">{children}</div>
    </motion.section>
  )
}
