import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MeshTransmissionMaterial } from '@react-three/drei'
import * as THREE from 'three'
import type { Quality } from './useQuality'

/**
 * The hero object: a refractive core held inside three precision gimbal rings.
 *
 * Built from primitives rather than a downloaded model — it stays sharp at any
 * resolution, weighs nothing on the network, and every ring can be driven
 * independently by the frame loop.
 */
export function Core({ quality, pointer }: { quality: Quality; pointer: React.RefObject<THREE.Vector2> }) {
  const group = useRef<THREE.Group>(null)
  const coreRef = useRef<THREE.Mesh>(null)
  const ringA = useRef<THREE.Mesh>(null)
  const ringB = useRef<THREE.Mesh>(null)
  const ringC = useRef<THREE.Mesh>(null)
  const glow = useRef<THREE.PointLight>(null)

  // Brushed metal for the rings — high metalness, tight roughness, so the
  // lightformers read as long specular streaks rather than blown highlights.
  const metal = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#c9d2e8'),
        metalness: 1,
        roughness: 0.22,
        envMapIntensity: 2.4,
      }),
    [],
  )

  const darkMetal = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#2b3348'),
        metalness: 1,
        roughness: 0.35,
        envMapIntensity: 1.8,
      }),
    [],
  )

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const p = pointer.current ?? new THREE.Vector2()

    if (group.current) {
      // Parallax: the whole assembly leans toward the cursor, damped so it
      // settles rather than snapping.
      group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, p.x * 0.35, 2.5, delta)
      group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, -p.y * 0.22, 2.5, delta)
      group.current.position.y = Math.sin(t * 0.5) * 0.12
    }

    // Counter-rotating gimbals at incommensurate speeds never repeat visually.
    if (ringA.current) ringA.current.rotation.z = t * 0.32
    if (ringB.current) {
      ringB.current.rotation.x = t * -0.24
      ringB.current.rotation.y = t * 0.14
    }
    if (ringC.current) {
      ringC.current.rotation.y = t * 0.19
      ringC.current.rotation.z = -t * 0.11
    }

    if (coreRef.current) {
      coreRef.current.rotation.y = t * 0.18
      coreRef.current.rotation.x = Math.sin(t * 0.3) * 0.15
    }

    if (glow.current) glow.current.intensity = 5 + Math.sin(t * 1.6) * 1.6
  })

  const segs = quality.ringSegments

  return (
    <group ref={group} scale={1}>
      {/* refractive core */}
      <mesh ref={coreRef} castShadow={quality.shadows}>
        <icosahedronGeometry args={[0.95, 1]} />
        {quality.transmission ? (
          <MeshTransmissionMaterial
            samples={6}
            resolution={512}
            thickness={1.1}
            roughness={0.08}
            anisotropy={0.4}
            chromaticAberration={0.35}
            distortion={0.25}
            distortionScale={0.4}
            temporalDistortion={0.1}
            ior={1.6}
            color="#dfe6ff"
            attenuationColor="#7189ff"
            attenuationDistance={2.4}
          />
        ) : (
          // Fallback keeps the same silhouette and rim light without the
          // render-target cost of true refraction.
          <meshPhysicalMaterial
            color="#8fa4ff"
            metalness={0.35}
            roughness={0.12}
            transmission={0}
            emissive="#3f47e8"
            emissiveIntensity={0.35}
            clearcoat={1}
            clearcoatRoughness={0.1}
            envMapIntensity={2.2}
          />
        )}
      </mesh>

      {/* inner light that bleeds through the core and feeds bloom */}
      <pointLight ref={glow} position={[0, 0, 0]} color="#7189ff" intensity={6} distance={6} />

      {/* gimbal rings */}
      <mesh ref={ringA} material={metal} castShadow={quality.shadows}>
        <torusGeometry args={[1.55, 0.028, 16, segs]} />
      </mesh>

      <mesh ref={ringB} material={metal} rotation={[Math.PI / 2.6, 0, 0]} castShadow={quality.shadows}>
        <torusGeometry args={[1.95, 0.022, 16, segs]} />
      </mesh>

      <mesh ref={ringC} material={darkMetal} rotation={[0, Math.PI / 3, Math.PI / 5]} castShadow={quality.shadows}>
        <torusGeometry args={[2.4, 0.035, 16, segs]} />
      </mesh>

      {/* machined bolts riding the outer ring */}
      <Bolts radius={2.4} count={quality.tier === 'low' ? 4 : 8} material={metal} />
    </group>
  )
}

function Bolts({ radius, count, material }: { radius: number; count: number; material: THREE.Material }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])

  useFrame((state) => {
    if (!ref.current) return
    const t = state.clock.elapsedTime

    for (let i = 0; i < count; i += 1) {
      const angle = (i / count) * Math.PI * 2 + t * 0.19
      dummy.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius)
      dummy.rotation.set(Math.PI / 2, 0, angle + t * 0.8)
      dummy.updateMatrix()
      ref.current.setMatrixAt(i, dummy.matrix)
    }
    ref.current.instanceMatrix.needsUpdate = true
  })

  // Instanced so eight bolts cost one draw call.
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} material={material} rotation={[0, Math.PI / 3, Math.PI / 5]}>
      <cylinderGeometry args={[0.075, 0.075, 0.06, 6]} />
    </instancedMesh>
  )
}
