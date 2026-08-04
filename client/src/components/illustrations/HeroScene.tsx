import { motion } from 'framer-motion'
import { BadgeCheck, MapPin, Star } from 'lucide-react'
import { SERVICES } from '@/lib/constants'
import { WorkerCharacter } from './WorkerCharacter'

/**
 * The hero composition: a worker character standing inside a radar of nearby
 * trades, with live-feeling cards floating around them.
 */
export function HeroScene() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[540px]">
      {/* radar rings */}
      <div className="absolute inset-0 grid place-items-center" aria-hidden>
        {[0, 1, 2].map((ring) => (
          <motion.span
            key={ring}
            className="absolute rounded-full border border-brand-200/70"
            style={{ width: `${44 + ring * 22}%`, height: `${44 + ring * 22}%` }}
            animate={{ scale: [1, 1.045, 1], opacity: [0.35, 0.75, 0.35] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: ring * 0.6 }}
          />
        ))}
        <motion.span
          className="absolute h-[44%] w-[44%] rounded-full bg-brand-gradient opacity-[0.08] blur-2xl"
          animate={{ scale: [1, 1.18, 1] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      {/* orbiting trade icons */}
      <motion.div
        className="absolute inset-[6%]"
        animate={{ rotate: 360 }}
        transition={{ duration: 44, repeat: Infinity, ease: 'linear' }}
        aria-hidden
      >
        {SERVICES.map((service, index) => {
          const angle = (index / SERVICES.length) * Math.PI * 2 - Math.PI / 2
          const Icon = service.icon
          return (
            <motion.div
              key={service.profession}
              className="absolute grid h-12 w-12 place-items-center rounded-2xl border border-ink-100 bg-white/95 shadow-card backdrop-blur sm:h-14 sm:w-14"
              style={{
                left: `${50 + Math.cos(angle) * 46}%`,
                top: `${50 + Math.sin(angle) * 46}%`,
                translateX: '-50%',
                translateY: '-50%',
              }}
              animate={{ rotate: -360 }}
              transition={{ duration: 44, repeat: Infinity, ease: 'linear' }}
            >
              <Icon className="h-5 w-5 sm:h-6 sm:w-6" style={{ color: service.accent }} aria-hidden />
            </motion.div>
          )
        })}
      </motion.div>

      {/* the worker */}
      <div className="absolute inset-x-0 bottom-[8%] mx-auto w-[46%]">
        <WorkerCharacter />
      </div>

      {/* floating proof cards */}
      <motion.div
        className="absolute left-[-2%] top-[16%] w-[170px] rounded-2xl border border-ink-100 bg-white/95 p-3 shadow-card backdrop-blur sm:w-[195px]"
        initial={{ opacity: 0, x: -30, scale: 0.9 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        transition={{ delay: 0.5, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.div animate={{ y: [0, -9, 0] }} transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}>
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-violetish-600 text-xs font-bold text-white">
              RK
            </span>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-bold text-ink-900">Ramesh Kumar</p>
              <p className="text-[11px] text-ink-500">Plumber · 2.1 km</p>
            </div>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" aria-hidden />
              4.9
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Available
            </span>
          </div>
        </motion.div>
      </motion.div>

      <motion.div
        className="absolute right-[-1%] top-[36%] w-[160px] rounded-2xl border border-ink-100 bg-white/95 p-3 shadow-card backdrop-blur sm:w-[180px]"
        initial={{ opacity: 0, x: 30, scale: 0.9 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        transition={{ delay: 0.75, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.div animate={{ y: [0, 10, 0] }} transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-400">Job accepted</p>
          <p className="mt-1 text-[13px] font-bold leading-snug text-ink-900">Kitchen sink repair</p>
          <div className="mt-2 flex items-center gap-1.5 text-[11px] text-ink-500">
            <MapPin className="h-3 w-3" aria-hidden />
            T. Nagar · ₹700
          </div>
          <motion.div
            className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink-100"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
          >
            <motion.div
              className="h-full rounded-full bg-emerald-500"
              initial={{ width: '0%' }}
              animate={{ width: ['0%', '100%'] }}
              transition={{ duration: 2.4, delay: 1.3, repeat: Infinity, repeatDelay: 3 }}
            />
          </motion.div>
        </motion.div>
      </motion.div>

      <motion.div
        className="absolute bottom-[10%] right-[6%] rounded-2xl border border-ink-100 bg-white/95 px-3 py-2 shadow-card backdrop-blur"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1, duration: 0.6 }}
      >
        <motion.div
          className="flex items-center gap-2"
          animate={{ y: [0, -7, 0] }}
          transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
        >
          <BadgeCheck className="h-4 w-4 text-brand-600" aria-hidden />
          <span className="text-[12px] font-bold text-ink-800">ID verified</span>
        </motion.div>
      </motion.div>
    </div>
  )
}
