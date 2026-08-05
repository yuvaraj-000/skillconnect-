import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Environment, Lightformer, MeshReflectorMaterial } from '@react-three/drei'
import * as THREE from 'three'
import type { Quality } from './useQuality'

/**
 * Lighting environment, built entirely from lightformers.
 *
 * A downloaded HDRI would be the usual route, but authoring the environment in
 * code means no megabyte texture fetch, and the studio strips can be animated —
 * which is what makes the metal read as *moving* under light rather than
 * sitting in a static reflection.
 */
export function StudioEnvironment({ quality }: { quality: Quality }) {
  const rig = useRef<THREE.Group>(null)

  useFrame((state, delta) => {
    // Drifting key light keeps specular highlights alive on the rings.
    if (rig.current) rig.current.rotation.y += delta * 0.06
    void state
  })

  return (
    <Environment resolution={quality.tier === 'high' ? 512 : 256} frames={Infinity}>
      <color attach="background" args={['#04050a']} />

      {/* key: long vertical strip, the main specular streak */}
      <Lightformer intensity={5} color="#ffffff" position={[-4, 2, -6]} rotation={[0, Math.PI / 2, 0]} scale={[1.2, 8, 1]} />

      {/* brand fill from the left */}
      <Lightformer intensity={3.2} color="#5063f7" position={[-8, 1, 2]} rotation={[0, Math.PI / 2, 0]} scale={[1, 6, 1]} />

      {/* violet rim from the right */}
      <Lightformer intensity={3.6} color="#a78bfa" position={[8, 0, 1]} rotation={[0, -Math.PI / 2, 0]} scale={[1, 6, 1]} />

      {/* cyan kicker below for the underside of the rings */}
      <Lightformer intensity={1.8} color="#38d6ff" position={[0, -4, 2]} rotation={[Math.PI / 2, 0, 0]} scale={[6, 2, 1]} />

      {/* soft top bounce */}
      <Lightformer intensity={1.4} color="#ffffff" position={[0, 6, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[10, 10, 1]} />

      <group ref={rig}>
        <Lightformer intensity={2.4} color="#ffffff" position={[5, 3, 4]} rotation={[0, -Math.PI / 3, 0]} scale={[0.6, 4, 1]} />
      </group>
    </Environment>
  )
}

/** Polished floor. Real screen-space reflections, faded out with distance. */
export function ReflectiveFloor({ quality }: { quality: Quality }) {
  if (!quality.reflections) {
    return (
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.6, 0]}>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#07080f" metalness={0.6} roughness={0.55} />
      </mesh>
    )
  }

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.6, 0]}>
      <planeGeometry args={[42, 42]} />
      <MeshReflectorMaterial
        blur={[320, 96]}
        resolution={quality.tier === 'high' ? 1024 : 512}
        mixBlur={1}
        mixStrength={38}
        roughness={0.85}
        depthScale={1.2}
        minDepthThreshold={0.3}
        maxDepthThreshold={1.4}
        color="#05060c"
        metalness={0.7}
        mirror={0}
      />
    </mesh>
  )
}

/** Slow-drifting motes that give the volume some density. */
export function Motes({ count, radius = 9 }: { count: number; radius?: number }) {
  const ref = useRef<THREE.Points>(null)

  const { positions, speeds } = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const speeds = new Float32Array(count)

    for (let i = 0; i < count; i += 1) {
      // Spherical distribution biased outward so the centre stays readable.
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      const r = radius * (0.45 + Math.random() * 0.55)

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = (Math.random() - 0.35) * 7
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)
      speeds[i] = 0.1 + Math.random() * 0.35
    }

    return { positions, speeds }
  }, [count, radius])

  useFrame((state) => {
    if (!ref.current) return
    const t = state.clock.elapsedTime
    const array = ref.current.geometry.attributes.position.array as Float32Array

    for (let i = 0; i < count; i += 1) {
      array[i * 3 + 1] += speeds[i] * 0.004
      if (array[i * 3 + 1] > 4) array[i * 3 + 1] = -3
      array[i * 3] += Math.sin(t * 0.2 + i) * 0.0012
    }
    ref.current.geometry.attributes.position.needsUpdate = true
    ref.current.rotation.y = t * 0.015
  })

  if (!count) return null

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.035}
        color="#9cb0ff"
        transparent
        opacity={0.65}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}
