import { useEffect, useState } from 'react'

export type QualityTier = 'high' | 'medium' | 'low' | 'off'

export interface Quality {
  tier: QualityTier
  dpr: [number, number]
  /** Refractive glass is the single most expensive material in the scene. */
  transmission: boolean
  reflections: boolean
  depthOfField: boolean
  bloom: boolean
  shadows: boolean
  ringSegments: number
  particles: number
}

const PRESETS: Record<QualityTier, Quality> = {
  high: {
    tier: 'high',
    dpr: [1, 1.75],
    transmission: true,
    reflections: true,
    depthOfField: true,
    bloom: true,
    shadows: true,
    ringSegments: 128,
    particles: 90,
  },
  medium: {
    tier: 'medium',
    dpr: [1, 1.4],
    transmission: false,
    reflections: true,
    depthOfField: false,
    bloom: true,
    shadows: true,
    ringSegments: 96,
    particles: 55,
  },
  low: {
    tier: 'low',
    dpr: [1, 1.15],
    transmission: false,
    reflections: false,
    depthOfField: false,
    bloom: true,
    shadows: false,
    ringSegments: 64,
    particles: 24,
  },
  off: {
    tier: 'off',
    dpr: [1, 1],
    transmission: false,
    reflections: false,
    depthOfField: false,
    bloom: false,
    shadows: false,
    ringSegments: 32,
    particles: 0,
  },
}

function detectTier(): QualityTier {
  if (typeof window === 'undefined') return 'off'

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced) return 'off'

  // No WebGL2 (or a blocked context) means the scene cannot run at all.
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl')
    if (!gl) return 'off'

    const debug = (gl as WebGLRenderingContext).getExtension('WEBGL_debug_renderer_info')
    const renderer = debug
      ? String((gl as WebGLRenderingContext).getParameter(debug.UNMASKED_RENDERER_WEBGL))
      : ''

    // Software rasterisers cannot sustain transmission + reflections.
    if (/swiftshader|llvmpipe|software|mesa offscreen/i.test(renderer)) return 'low'
  } catch {
    return 'off'
  }

  const cores = navigator.hardwareConcurrency ?? 4
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8
  const coarse = window.matchMedia('(pointer: coarse)').matches
  const narrow = window.innerWidth < 900

  if (coarse || narrow) return cores >= 8 && memory >= 6 ? 'medium' : 'low'
  if (cores <= 4 || memory <= 4) return 'medium'
  return 'high'
}

/**
 * Picks a render budget once on mount, and can be downgraded at runtime by the
 * scene's own performance monitor when frames start dropping.
 */
export function useQuality(): [Quality, (tier: QualityTier) => void] {
  const [tier, setTier] = useState<QualityTier>('off')

  useEffect(() => {
    setTier(detectTier())
  }, [])

  return [PRESETS[tier], setTier]
}

export const qualityPreset = (tier: QualityTier): Quality => PRESETS[tier]
