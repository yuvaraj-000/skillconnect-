/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      // Full 1% opacity scale so colour modifiers like `ring-brand-500/12`
      // work inside @apply as well as in markup.
      opacity: Object.fromEntries(Array.from({ length: 101 }, (_, index) => [index, String(index / 100)])),

      colors: {
        /* The canvas. Near-black with a cool cast — never pure #000, which
           kills the sense of depth once bloom and glass are layered on top. */
        void: {
          950: '#04050a',
          900: '#070810',
          850: '#0a0c16',
          800: '#0e111c',
          750: '#131725',
          700: '#191e2f',
          600: '#232a40',
          500: '#2f3852',
        },
        /* Text + hairlines, tuned for contrast on the void scale. */
        haze: {
          50: '#f7f8fc',
          100: '#e9ecf5',
          200: '#ced4e6',
          300: '#a7b0cb',
          400: '#7c86a6',
          500: '#5c6685',
          600: '#454e69',
          700: '#333b52',
          800: '#242a3c',
        },
        /* Signature electric indigo → violet. */
        brand: {
          50: '#eef2ff',
          100: '#dfe6ff',
          200: '#c3d0ff',
          300: '#9cb0ff',
          400: '#7189ff',
          500: '#5063f7',
          600: '#3f47e8',
          700: '#3438c8',
          800: '#2d31a0',
          900: '#2a2f7f',
          950: '#1a1c4d',
        },
        iris: {
          300: '#c4b3ff',
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7439e8',
        },
        /* Signal colours — used sparingly, never decoratively. */
        signal: {
          live: '#3ee594',
          warn: '#ffb547',
          alert: '#ff5c6c',
          data: '#38d6ff',
        },
      },

      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'SFMono-Regular', 'ui-monospace', 'monospace'],
      },

      letterSpacing: {
        tightest: '-0.05em',
        cinema: '-0.035em',
      },

      boxShadow: {
        /* Elevation on dark needs light, not shade — a rim plus a deep drop. */
        glass: 'inset 0 1px 0 0 rgba(255,255,255,0.07), 0 1px 2px rgba(0,0,0,0.4), 0 24px 48px -24px rgba(0,0,0,0.8)',
        lift: 'inset 0 1px 0 0 rgba(255,255,255,0.10), 0 2px 4px rgba(0,0,0,0.4), 0 40px 80px -32px rgba(0,0,0,0.9)',
        halo: '0 0 0 1px rgba(80,99,247,0.30), 0 8px 32px -8px rgba(80,99,247,0.45)',
        'halo-lg': '0 0 0 1px rgba(80,99,247,0.40), 0 16px 64px -12px rgba(80,99,247,0.60)',
        bevel: 'inset 0 1px 0 0 rgba(255,255,255,0.12), inset 0 -1px 0 0 rgba(0,0,0,0.3)',
      },

      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
        '6xl': '3rem',
      },

      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #5063f7 0%, #7439e8 55%, #a78bfa 100%)',
        'brand-sheen': 'linear-gradient(135deg, #9cb0ff 0%, #ffffff 45%, #c4b3ff 100%)',
        aurora:
          'radial-gradient(60% 50% at 15% 0%, rgba(80,99,247,0.28) 0%, transparent 60%), radial-gradient(45% 45% at 85% 10%, rgba(139,92,246,0.22) 0%, transparent 60%), radial-gradient(50% 40% at 50% 100%, rgba(56,214,255,0.12) 0%, transparent 60%)',
        'glass-sheen': 'linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.01) 40%, transparent 100%)',
        shimmer: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.12) 50%, transparent 100%)',
        'hairline-x': 'linear-gradient(90deg, transparent, rgba(255,255,255,0.14), transparent)',
      },

      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-14px)' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-22px) rotate(1.5deg)' },
        },
        shimmer: { '100%': { transform: 'translateX(100%)' } },
        'pulse-ring': {
          '0%': { transform: 'scale(0.7)', opacity: '0.6' },
          '80%, 100%': { transform: 'scale(2.4)', opacity: '0' },
        },
        'gradient-pan': {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        'scan-line': {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(400%)' },
        },
        'aurora-drift': {
          '0%, 100%': { transform: 'translate3d(0,0,0) scale(1)' },
          '33%': { transform: 'translate3d(3%, -2%, 0) scale(1.08)' },
          '66%': { transform: 'translate3d(-2%, 3%, 0) scale(0.96)' },
        },
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.25' },
        },
        'spin-slow': { to: { transform: 'rotate(360deg)' } },
        marquee: {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(-50%)' },
        },
      },

      animation: {
        float: 'float 7s ease-in-out infinite',
        'float-slow': 'float-slow 11s ease-in-out infinite',
        shimmer: 'shimmer 2.4s infinite',
        'pulse-ring': 'pulse-ring 3s cubic-bezier(0.24, 0, 0.38, 1) infinite',
        'gradient-pan': 'gradient-pan 9s ease infinite',
        'scan-line': 'scan-line 7s linear infinite',
        'aurora-drift': 'aurora-drift 22s ease-in-out infinite',
        blink: 'blink 1.6s ease-in-out infinite',
        'spin-slow': 'spin-slow 26s linear infinite',
        marquee: 'marquee 38s linear infinite',
      },

      transitionTimingFunction: {
        /* One easing language across the product. */
        cinema: 'cubic-bezier(0.16, 1, 0.3, 1)',
        premium: 'cubic-bezier(0.22, 1, 0.36, 1)',
        swift: 'cubic-bezier(0.4, 0, 0.2, 1)',
      },

      backdropBlur: { xs: '2px', '2xl': '40px' },
    },
  },
  plugins: [],
}
