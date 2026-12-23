import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

import { LEAF_POSES, leafLive, measureStops, poseAt, type JourneyStop, type LeafPose } from './leafJourney'
import { leafFragment, leafVertex } from './leafShader'

const LEAF_W = 1.15
const LEAF_H = 1.9
/** How quickly the leaf catches up with the scroll position (higher = snappier). */
const FOLLOW = 3.6

function useJourneyStops() {
  const stops = useRef<JourneyStop[]>([])
  useEffect(() => {
    const measure = () => {
      stops.current = measureStops()
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(document.body)
    window.addEventListener('resize', measure)
    document.fonts?.ready.then(measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])
  return stops
}

function Leaf({ stops }: { stops: React.RefObject<JourneyStop[]> }) {
  const group = useRef<THREE.Group>(null)
  const target = useMemo<LeafPose>(() => ({ ...LEAF_POSES.hero }), [])
  const current = useMemo<LeafPose>(() => ({ ...LEAF_POSES.hero }), [])
  const { viewport } = useThree()

  const geometry = useMemo(() => new THREE.PlaneGeometry(LEAF_W, LEAF_H, 96, 160), [])
  const stem = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -LEAF_H / 2 + 0.06, 0.02),
      new THREE.Vector3(0.02, -LEAF_H / 2 - 0.18, 0.06),
      new THREE.Vector3(0.08, -LEAF_H / 2 - 0.42, 0.04),
    ])
    return new THREE.TubeGeometry(curve, 24, 0.018, 8, false)
  }, [])

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: leafVertex,
        fragmentShader: leafFragment,
        transparent: true,
        side: THREE.DoubleSide,
        uniforms: {
          uTime: { value: 0 },
          uCurl: { value: 0.45 },
          uDisease: { value: 0 },
          uScan: { value: 0 },
          uFound: { value: 0 },
          uGlow: { value: 1 },
          uHealthyA: { value: new THREE.Color('#0f5f2e') },
          uHealthyB: { value: new THREE.Color('#5fe08f') },
          uVein: { value: new THREE.Color('#b9f5c9') },
          uLesion: { value: new THREE.Color('#7a4a1e') },
          uHalo: { value: new THREE.Color('#d8c24a') },
          uScanColor: { value: new THREE.Color('#7cf0d8') },
        },
      }),
    [],
  )

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 20)
    poseAt(stops.current ?? [], window.scrollY, target)

    // On narrow screens the leaf sits behind the text instead of beside it.
    const narrow = viewport.aspect < 0.85
    for (const key of Object.keys(current) as (keyof LeafPose)[]) {
      current[key] = THREE.MathUtils.damp(current[key], target[key], FOLLOW, dt)
    }
    Object.assign(leafLive, current)

    const g = group.current
    if (!g) return
    const xFactor = narrow ? 0.18 : 1
    const scale = current.scale * (narrow ? 0.72 : 1) * Math.min(1, viewport.height / 3.6)
    g.position.set(
      current.x * xFactor * (viewport.width / 2),
      current.y * (viewport.height / 2) + (narrow ? 0.35 : 0),
      0,
    )
    g.rotation.set(
      current.rotX + Math.sin(state.clock.elapsedTime * 0.5) * 0.04,
      current.rotY + state.pointer.x * 0.12,
      current.rotZ + state.pointer.y * 0.05,
    )
    g.scale.setScalar(scale)

    const u = material.uniforms
    u.uTime.value = state.clock.elapsedTime
    u.uCurl.value = current.curl
    u.uDisease.value = current.disease
    u.uScan.value = current.scan
    u.uFound.value = current.found
    u.uGlow.value = current.glow
  })

  return (
    <group ref={group}>
      <mesh geometry={geometry} material={material} />
      <mesh geometry={stem}>
        <meshBasicMaterial color="#2f7a46" />
      </mesh>
      <Spores />
    </group>
  )
}

/** Brown spores that drift off the leaf while it is sick. */
function seeded(seed: number) {
  let t = seed
  return () => {
    t = (t + 0x6d2b79f5) | 0
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

function Spores() {
  const count = 160
  const ref = useRef<THREE.Points>(null)
  const { positions, seeds } = useMemo(() => {
    const random = seeded(11)
    const positions = new Float32Array(count * 3)
    const seeds = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (random() - 0.5) * LEAF_W * 0.8
      positions[i * 3 + 1] = (random() - 0.3) * LEAF_H * 0.8
      positions[i * 3 + 2] = random() * 0.2
      seeds[i] = random()
    }
    return { positions, seeds }
  }, [])
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uTime: { value: 0 }, uAmount: { value: 0 } },
        vertexShader: /* glsl */ `
          uniform float uTime;
          uniform float uAmount;
          attribute float aSeed;
          varying float vAlpha;
          void main() {
            vec3 p = position;
            float life = fract(uTime * (0.08 + aSeed * 0.12) + aSeed);
            p.y += life * 0.9;
            p.x += sin(life * 6.28 + aSeed * 20.0) * 0.12;
            p.z += life * 0.6;
            vAlpha = uAmount * (1.0 - life) * smoothstep(0.0, 0.1, life);
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_PointSize = (2.0 + aSeed * 4.0) * (6.0 / -mv.z);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: /* glsl */ `
          varying float vAlpha;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            if (d > 0.5) discard;
            gl_FragColor = vec4(0.78, 0.6, 0.3, vAlpha * smoothstep(0.5, 0.1, d));
          }
        `,
      }),
    [],
  )
  useFrame((state) => {
    const points = ref.current
    if (!points) return
    const uniforms = (points.material as THREE.ShaderMaterial).uniforms
    uniforms.uTime.value = state.clock.elapsedTime
    uniforms.uAmount.value = leafLive.spores
  })
  return (
    <points ref={ref} material={material}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
      </bufferGeometry>
    </points>
  )
}

/** Faint green dust in depth, drifting with the scroll for parallax. */
function Dust() {
  const count = 700
  const ref = useRef<THREE.Points>(null)
  const positions = useMemo(() => {
    const random = seeded(23)
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (random() - 0.5) * 16
      arr[i * 3 + 1] = (random() - 0.5) * 12
      arr[i * 3 + 2] = -random() * 8 - 0.5
    }
    return arr
  }, [])
  useFrame((state) => {
    if (!ref.current) return
    ref.current.rotation.y = state.clock.elapsedTime * 0.01
    ref.current.position.y = (window.scrollY / window.innerHeight) * 0.6
  })
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#6fdc9a" size={0.025} sizeAttenuation transparent opacity={0.35} depthWrite={false} />
    </points>
  )
}

export default function LeafScene() {
  const stops = useJourneyStops()
  return (
    <div className="leaf-canvas" aria-hidden="true">
      <Canvas
        // The canvas sits over the whole page, so it must never catch clicks; it still follows the mouse via body.
        eventSource={document.body}
        eventPrefix="client"
        style={{ pointerEvents: 'none' }}
        dpr={[1, 2]}
        camera={{ position: [0, 0, 6], fov: 35 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <Dust />
        <Leaf stops={stops} />
      </Canvas>
    </div>
  )
}
