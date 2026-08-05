import { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { AdaptiveDpr, PerformanceMonitor, Preload } from '@react-three/drei'
import { Bloom, ChromaticAberration, DepthOfField, EffectComposer, Noise, Vignette } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import * as THREE from 'three'
import { Core } from './Core'
import { Motes, ReflectiveFloor, StudioEnvironment } from './Stage'
import { useQuality, type QualityTier } from './useQuality'

/** Cursor-driven camera drift. Subtle enough to feel like weight, not motion sickness. */
function CameraRig({ pointer, scrollProgress }: { pointer: React.RefObject<THREE.Vector2>; scrollProgress: React.RefObject<number> }) {
  const { camera } = useThree()
  const target = useRef(new THREE.Vector3(0, 0, 0))

  useFrame((state, delta) => {
    const p = pointer.current ?? new THREE.Vector2()
    const scroll = scrollProgress.current ?? 0
    const t = state.clock.elapsedTime

    // Slow orbit + parallax + a scroll-driven push-in.
    const orbit = Math.sin(t * 0.09) * 0.6
    const targetX = orbit + p.x * 1.4
    const targetY = 0.35 + p.y * -0.8 + scroll * 1.2
    const targetZ = 8.4 - scroll * 2.6

    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetX, 1.6, delta)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetY, 1.6, delta)
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetZ, 1.6, delta)
    camera.lookAt(target.current)
  })

  return null
}

/**
 * Keeps the object out of the headline's column.
 *
 * On wide screens the copy owns the left third, so the core is pushed right and
 * scaled down; on narrow screens it recentres and sits behind the text as a
 * backdrop instead.
 */
function ComposedCore({
  quality,
  pointer,
}: {
  quality: ReturnType<typeof useQuality>[0]
  pointer: React.RefObject<THREE.Vector2>
}) {
  const width = useThree((state) => state.size.width)
  const wide = width >= 1024

  return (
    <group position={[wide ? 2.5 : 0, wide ? 0.1 : 0.4, 0]} scale={wide ? 0.92 : 0.66}>
      <Core quality={quality} pointer={pointer} />
    </group>
  )
}

function SceneContents({
  quality,
  pointer,
  scrollProgress,
}: {
  quality: ReturnType<typeof useQuality>[0]
  pointer: React.RefObject<THREE.Vector2>
  scrollProgress: React.RefObject<number>
}) {
  return (
    <>
      <CameraRig pointer={pointer} scrollProgress={scrollProgress} />

      <StudioEnvironment quality={quality} />

      <ambientLight intensity={0.25} />
      <directionalLight
        position={[5, 8, 4]}
        intensity={1.4}
        color="#dfe6ff"
        castShadow={quality.shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      />
      <spotLight position={[-6, 6, -4]} angle={0.5} penumbra={1} intensity={2.2} color="#7189ff" />

      <ComposedCore quality={quality} pointer={pointer} />
      <Motes count={quality.particles} />
      <ReflectiveFloor quality={quality} />

      {quality.bloom && (
        <EffectComposer multisampling={0} enableNormalPass={false}>
          {quality.depthOfField ? (
            <DepthOfField focusDistance={0.012} focalLength={0.05} bokehScale={4} height={480} />
          ) : (
            <></>
          )}
          <Bloom intensity={0.85} luminanceThreshold={0.65} luminanceSmoothing={0.35} mipmapBlur radius={0.75} />
          {/* Just enough fringing to suggest a real lens — past ~0.0004 it
              starts reading as a rendering glitch on high-contrast edges. */}
          <ChromaticAberration
            blendFunction={BlendFunction.NORMAL}
            offset={new THREE.Vector2(0.0003, 0.0004)}
            radialModulation={false}
            modulationOffset={0}
          />
          <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.35} />
          <Vignette eskil={false} offset={0.24} darkness={0.85} />
        </EffectComposer>
      )}

      <Preload all />
    </>
  )
}

/**
 * The hero's 3D layer.
 *
 * Renders behind the HTML content and never captures pointer events, so the
 * copy and CTAs above it stay fully interactive and accessible.
 */
export function HeroScene3D({ className }: { className?: string }) {
  const [quality, setTier] = useQuality()
  const pointer = useRef(new THREE.Vector2(0, 0))
  const scrollProgress = useRef(0)
  const [failed, setFailed] = useState(false)

  const onPointerMove = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    pointer.current.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      ((event.clientY - rect.top) / rect.height) * 2 - 1,
    )
  }, [])

  // Feed hero scroll into the camera rig by mutating a ref — this must never
  // re-render React, and the listener must be registered exactly once.
  useEffect(() => {
    const onScroll = () => {
      const limit = window.innerHeight
      scrollProgress.current = Math.min(1, Math.max(0, window.scrollY / limit))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  if (quality.tier === 'off' || failed) {
    return <StaticFallback className={className} />
  }

  return (
    <div
      className={className}
      onPointerMove={onPointerMove}
      onPointerLeave={() => pointer.current.set(0, 0)}
      aria-hidden
    >
      <Canvas
        dpr={quality.dpr}
        shadows={quality.shadows}
        gl={{
          antialias: quality.tier === 'high',
          powerPreference: 'high-performance',
          alpha: false,
          stencil: false,
          depth: true,
        }}
        camera={{ position: [0, 0.35, 8.4], fov: 42, near: 0.1, far: 60 }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.15
        }}
        onError={() => setFailed(true)}
        frameloop="always"
      >
        {/* Drop a tier when the frame budget slips, rather than stuttering. */}
        <PerformanceMonitor
          onDecline={() => {
            const next: Record<QualityTier, QualityTier> = { high: 'medium', medium: 'low', low: 'low', off: 'off' }
            setTier(next[quality.tier])
          }}
        />
        <AdaptiveDpr pixelated={false} />

        <Suspense fallback={null}>
          <SceneContents quality={quality} pointer={pointer} scrollProgress={scrollProgress} />
        </Suspense>
      </Canvas>
    </div>
  )
}

/**
 * Shown when WebGL is unavailable or the visitor asked for reduced motion.
 * Same composition read in CSS so the hero never looks empty.
 */
function StaticFallback({ className }: { className?: string }) {
  return (
    <div className={className} aria-hidden>
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-1/2 h-[42vmin] w-[42vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-gradient opacity-40 blur-[80px]" />
        <div className="absolute left-1/2 top-1/2 h-[52vmin] w-[52vmin] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10" />
        <div className="absolute left-1/2 top-1/2 h-[64vmin] w-[64vmin] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.06]" />
        <div className="absolute left-1/2 top-1/2 h-[76vmin] w-[76vmin] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.04]" />
      </div>
    </div>
  )
}

export default HeroScene3D
