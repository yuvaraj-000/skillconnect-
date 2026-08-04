/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      // Full 1% opacity scale so colour modifiers like `ring-brand-500/12`
      // work inside @apply as well as in markup.
      opacity: Object.fromEntries(Array.from({ length: 101 }, (_, index) => [index, String(index / 100)])),
      colors: {
        brand: {
          50: '#eef4ff',
          100: '#dce6ff',
          200: '#c0d2ff',
          300: '#96b4ff',
          400: '#6b8dfc',
          500: '#4a68f5',
          600: '#3549e9',
          700: '#2b39cd',
          800: '#2832a6',
          900: '#273183',
          950: '#1b1f50',
        },
        violetish: {
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7c3aed',
        },
        ink: {
          50: '#f7f8fa',
          100: '#eef0f4',
          200: '#dfe3ea',
          300: '#c6ccd8',
          400: '#98a1b3',
          500: '#6b7488',
          600: '#4d5566',
          700: '#3a4152',
          800: '#252b38',
          900: '#151922',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(16, 24, 40, 0.04), 0 8px 24px -12px rgba(16, 24, 40, 0.12)',
        card: '0 1px 3px rgba(16, 24, 40, 0.05), 0 12px 32px -16px rgba(16, 24, 40, 0.16)',
        lift: '0 8px 16px -8px rgba(53, 73, 233, 0.20), 0 24px 48px -24px rgba(16, 24, 40, 0.28)',
        glow: '0 0 0 1px rgba(74, 104, 245, 0.14), 0 12px 40px -12px rgba(74, 104, 245, 0.45)',
        inset: 'inset 0 1px 0 rgba(255, 255, 255, 0.6)',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #4a68f5 0%, #6d5cf6 50%, #8b5cf6 100%)',
        'brand-gradient-soft': 'linear-gradient(135deg, #eef4ff 0%, #f3f0ff 100%)',
        'mesh':
          'radial-gradient(at 12% 18%, rgba(74,104,245,0.18) 0px, transparent 55%), radial-gradient(at 88% 8%, rgba(139,92,246,0.16) 0px, transparent 50%), radial-gradient(at 70% 88%, rgba(56,189,248,0.12) 0px, transparent 45%)',
        shimmer: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.65) 50%, transparent 100%)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-18px) rotate(2deg)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(0.7)', opacity: '0.55' },
          '80%, 100%': { transform: 'scale(2.2)', opacity: '0' },
        },
        'gradient-pan': {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        'slide-up-fade': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          from: { opacity: '0', transform: 'scale(0.96)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        'draw-check': {
          to: { strokeDashoffset: '0' },
        },
        marquee: {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(-50%)' },
        },
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.25' },
        },
        wave: {
          '0%, 60%, 100%': { transform: 'rotate(0deg)' },
          '20%': { transform: 'rotate(16deg)' },
          '40%': { transform: 'rotate(-8deg)' },
        },
        spark: {
          '0%, 100%': { opacity: '0.2', transform: 'scale(0.8)' },
          '50%': { opacity: '1', transform: 'scale(1.15)' },
        },
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        'float-slow': 'float-slow 9s ease-in-out infinite',
        shimmer: 'shimmer 1.8s infinite',
        'pulse-ring': 'pulse-ring 2.8s cubic-bezier(0.24, 0, 0.38, 1) infinite',
        'gradient-pan': 'gradient-pan 8s ease infinite',
        'slide-up-fade': 'slide-up-fade 0.4s cubic-bezier(0.22, 1, 0.36, 1)',
        'scale-in': 'scale-in 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
        marquee: 'marquee 32s linear infinite',
        'spin-slow': 'spin 3.5s linear infinite',
        blink: 'blink 1.4s ease-in-out infinite',
        wave: 'wave 2.6s ease-in-out infinite',
        spark: 'spark 3s ease-in-out infinite',
      },
      transitionTimingFunction: {
        premium: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
}
