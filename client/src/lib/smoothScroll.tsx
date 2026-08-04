import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const LenisContext = createContext<Lenis | null>(null)

/**
 * Momentum scrolling for the whole app.
 *
 * Lenis and GSAP share a single RAF loop — running two would double the work
 * and let ScrollTrigger read positions a frame behind what is painted.
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const instance = new Lenis({
      duration: 1.05,
      // Exponential ease-out: fast pickup, long glide, no rubber-band feel.
      easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)),
      orientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.6,
      // Native momentum on touch already feels right; overriding it fights the OS.
      syncTouch: false,
    })

    setLenis(instance)

    instance.on('scroll', ScrollTrigger.update)

    const tick = (time: number) => instance.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(tick)
      instance.destroy()
      setLenis(null)
    }
  }, [])

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>
}

export const useLenis = () => useContext(LenisContext)

/** Scroll to an element (or the top) through Lenis so the easing matches. */
export function useScrollTo() {
  const lenis = useLenis()

  return (target: string | number, offset = -80) => {
    if (lenis) lenis.scrollTo(target, { offset, duration: 1.2 })
    else if (typeof target === 'number') window.scrollTo({ top: target, behavior: 'smooth' })
    else document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' })
  }
}

/**
 * Runs a GSAP timeline scoped to a ref, cleaned up automatically.
 * `gsap.context` handles reverting every tween and ScrollTrigger it created.
 */
export function useGsap(setup: (context: gsap.Context) => void, deps: unknown[] = []) {
  const scope = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!scope.current) return undefined
    const ctx = gsap.context((self) => setup(self), scope.current)
    return () => ctx.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return scope
}

export { gsap, ScrollTrigger }
