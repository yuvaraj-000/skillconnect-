import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

/**
 * Hand-built SVG "character" for the hero and empty states.
 *
 * Drawn inline rather than loaded as an image so it stays crisp at any size,
 * costs no network request, and its parts (arm, tool, hard hat glint) can be
 * animated individually.
 */
export function WorkerCharacter({ className, palette = 'brand' }: { className?: string; palette?: 'brand' | 'amber' | 'emerald' }) {
  const colors = {
    brand: { suit: '#4a68f5', suitDark: '#3549e9', accent: '#8b5cf6' },
    amber: { suit: '#f59e0b', suitDark: '#d97706', accent: '#fbbf24' },
    emerald: { suit: '#10b981', suitDark: '#059669', accent: '#34d399' },
  }[palette]

  return (
    <motion.svg
      viewBox="0 0 220 260"
      className={cn('h-auto w-full', className)}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      role="img"
      aria-label="Illustration of a SkillConnect worker"
    >
      <defs>
        <linearGradient id="wc-suit" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={colors.suit} />
          <stop offset="100%" stopColor={colors.suitDark} />
        </linearGradient>
        <linearGradient id="wc-hat" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
      </defs>

      {/* soft ground shadow — scaled rather than animating `rx`, which SVG
          attribute interpolation does not handle reliably */}
      <motion.ellipse
        cx="110"
        cy="243"
        rx="58"
        ry="9"
        fill="#151922"
        style={{ transformOrigin: '110px 243px' }}
        initial={{ scaleX: 1, opacity: 0.08 }}
        animate={{ scaleX: [1, 0.9, 1], opacity: [0.08, 0.05, 0.08] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      />

      <motion.g animate={{ y: [0, -7, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}>
        {/* legs */}
        <path d="M88 178h20v54a8 8 0 0 1-16 0z" fill="#252b38" />
        <path d="M114 178h20v54a8 8 0 0 1-16 0z" fill="#1c212c" />
        <rect x="84" y="230" width="30" height="11" rx="5" fill="#0f1319" />
        <rect x="112" y="230" width="30" height="11" rx="5" fill="#0f1319" />

        {/* body */}
        <path d="M72 108c0-16 17-26 38-26s38 10 38 26v58a10 10 0 0 1-10 10H82a10 10 0 0 1-10-10z" fill="url(#wc-suit)" />
        {/* hi-vis strips */}
        <path d="M84 118h52v7H84z" fill="#fde68a" opacity="0.9" />
        <path d="M96 108v68M124 108v68" stroke="#fde68a" strokeWidth="5" opacity="0.55" />
        {/* pocket */}
        <rect x="122" y="140" width="20" height="16" rx="4" fill={colors.accent} opacity="0.55" />

        {/* left arm holding a wrench */}
        <motion.g
          style={{ originX: '78px', originY: '118px' }}
          animate={{ rotate: [0, -9, 0, 4, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <rect x="56" y="112" width="22" height="62" rx="11" fill={colors.suitDark} />
          <circle cx="67" cy="180" r="12" fill="#f2b48c" />
          <g transform="translate(52 186) rotate(-18)">
            <rect x="0" y="0" width="9" height="34" rx="4" fill="#94a3b8" />
            <path d="M4.5 0a9 9 0 1 1 0 -0.1z" fill="#cbd5e1" />
            <circle cx="4.5" cy="-4" r="6" fill="#e2e8f0" />
          </g>
        </motion.g>

        {/* right arm — waves hello */}
        <motion.g
          style={{ originX: '146px', originY: '120px' }}
          animate={{ rotate: [0, 18, -6, 14, 0] }}
          transition={{ duration: 3.4, repeat: Infinity, repeatDelay: 2.2, ease: 'easeInOut' }}
        >
          <rect x="142" y="112" width="22" height="58" rx="11" fill={colors.suitDark} />
          <circle cx="153" cy="176" r="12" fill="#f2b48c" />
        </motion.g>

        {/* head */}
        <g>
          <rect x="88" y="46" width="44" height="44" rx="20" fill="#f7c6a4" />
          <path d="M88 62c0-12 10-20 22-20s22 8 22 20z" fill="#3a2a20" />
          {/* eyes blink */}
          <motion.g animate={{ scaleY: [1, 1, 0.1, 1] }} transition={{ duration: 4.2, repeat: Infinity, times: [0, 0.86, 0.9, 1] }} style={{ originY: '70px' }}>
            <circle cx="101" cy="70" r="3" fill="#151922" />
            <circle cx="120" cy="70" r="3" fill="#151922" />
          </motion.g>
          <path d="M104 80q6 5 12 0" stroke="#151922" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </g>

        {/* hard hat */}
        <g>
          <path d="M80 48c2-19 14-30 30-30s28 11 30 30z" fill="url(#wc-hat)" />
          <rect x="74" y="46" width="72" height="9" rx="4.5" fill="#f59e0b" />
          <path d="M106 18h8v30h-8z" fill="#fcd34d" opacity="0.85" />
          <motion.circle
            cx="96"
            cy="34"
            r="4"
            fill="white"
            opacity="0.6"
            animate={{ opacity: [0.15, 0.7, 0.15] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          />
        </g>
      </motion.g>
    </motion.svg>
  )
}
