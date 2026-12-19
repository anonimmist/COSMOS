import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Html, Line, OrbitControls, Stars } from '@react-three/drei'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import objects from '../data/objects.json'
import moons from '../data/moons.json'
import type { UniverseObject } from '../types/object'
import { useUniverseStore, type CameraPreset, type ViewMode } from '../store/useUniverseStore'

const catalogue = [...objects, ...moons] as UniverseObject[]
const planetColors: Record<string, string> = {
  mercury: '#c7c2bd',
  venus: '#ffac42',
  earth: '#2878ff',
  mars: '#ff5037',
  jupiter: '#e8995a',
  saturn: '#f0ce72',
  uranus: '#40dce8',
  neptune: '#2865ff',
}

function CameraRig() {
  const { camera } = useThree()
  const controls = useRef<any>(null)
  const selectedId = useUniverseStore((state) => state.selectedId)
  const cameraRequest = useUniverseStore((state) => state.cameraRequest)
  const cameraPreset = useUniverseStore((state) => state.cameraPreset)
  const panRequest = useUniverseStore((state) => state.panRequest)
  const mode = useUniverseStore((state) => state.mode)
  const targetRef = useRef(new THREE.Vector3())
  const destinationRef = useRef(new THREE.Vector3())
  const transitionActive = useRef(false)
  const lastCameraRequest = useRef(cameraRequest)
  const lastSelectedId = useRef<string | null>(null)
  const lastPanRequest = useRef(panRequest)
  const pressedKeys = useRef(new Set<string>())

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target
      if (target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return
      const key = event.key.toLowerCase()
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
        event.preventDefault()
        pressedKeys.current.add(key)
      }
    }
    const onKeyUp = (event: KeyboardEvent) => pressedKeys.current.delete(event.key.toLowerCase())
    const onBlur = () => pressedKeys.current.clear()
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onBlur)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
    }
  }, [])

  useFrame((_, delta) => {
    const center = mode === 'solar' ? new THREE.Vector3(12, 1, 0) : new THREE.Vector3()
    const viewOffsets: Record<ViewMode, Record<CameraPreset, THREE.Vector3>> = {
      solar: {
        perspective: new THREE.Vector3(16, 20, 32),
        top: new THREE.Vector3(0, 48, 0.01),
        side: new THREE.Vector3(0, 8, 44),
      },
      galaxy: {
        perspective: new THREE.Vector3(0, 32, 46),
        top: new THREE.Vector3(0, 62, 0.01),
        side: new THREE.Vector3(0, 9, 58),
      },
      stars: {
        perspective: new THREE.Vector3(0, 24, 38),
        top: new THREE.Vector3(0, 48, 0.01),
        side: new THREE.Vector3(0, 8, 44),
      },
      exoplanets: {
        perspective: new THREE.Vector3(0, 24, 38),
        top: new THREE.Vector3(0, 48, 0.01),
        side: new THREE.Vector3(0, 8, 44),
      },
    }

    if (cameraRequest !== lastCameraRequest.current) {
      lastCameraRequest.current = cameraRequest
      targetRef.current.copy(center)
      destinationRef.current.copy(center).add(viewOffsets[mode][cameraPreset])
      transitionActive.current = true
    }

    if (selectedId !== lastSelectedId.current) {
      lastSelectedId.current = selectedId
      const item = catalogue.find((object) => object.id === selectedId)
      if (item) {
        targetRef.current.set(item.position.x, item.position.y, item.position.z)
        const distance = item.type === 'planet' ? 5.5 : item.type === 'moon' ? 3 : 3.5
        destinationRef.current.set(
          targetRef.current.x + distance,
          targetRef.current.y + distance * 0.42,
          targetRef.current.z + distance,
        )
        transitionActive.current = true
      }
    }

    if (transitionActive.current && controls.current) {
      const easing = 1 - Math.exp(-delta * 3.2)
      camera.position.lerp(destinationRef.current, easing)
      controls.current.target.lerp(targetRef.current, easing)
      if (camera.position.distanceTo(destinationRef.current) < 0.08 && controls.current.target.distanceTo(targetRef.current) < 0.04) {
        camera.position.copy(destinationRef.current)
        controls.current.target.copy(targetRef.current)
        transitionActive.current = false
      }
    }

    const pan = (x: number, y: number) => {
      if (!controls.current || (!x && !y)) return
      const direction = camera.getWorldDirection(new THREE.Vector3())
      const right = new THREE.Vector3().crossVectors(direction, camera.up).normalize()
      const up = new THREE.Vector3().crossVectors(right, direction).normalize()
      const distance = camera.position.distanceTo(controls.current.target)
      const offset = right.multiplyScalar(x * distance).add(up.multiplyScalar(y * distance))
      camera.position.add(offset)
      controls.current.target.add(offset)
    }

    const panX = panRequest.x - lastPanRequest.current.x
    const panY = panRequest.y - lastPanRequest.current.y
    if (panX || panY) pan(panX * 0.12, panY * 0.12)
    lastPanRequest.current = panRequest

    const keys = pressedKeys.current
    const moveX = Number(keys.has('d') || keys.has('arrowright')) - Number(keys.has('a') || keys.has('arrowleft'))
    const moveY = Number(keys.has('w') || keys.has('arrowup')) - Number(keys.has('s') || keys.has('arrowdown'))
    if (moveX || moveY) pan(moveX * delta * 0.5, moveY * delta * 0.5)

    if (selectedId) {
      const item = catalogue.find((object) => object.id === selectedId)
      if (item) {
        targetRef.current.set(item.position.x, item.position.y, item.position.z)
      }
    }
  })

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      dampingFactor={0.055}
      minDistance={1.5}
      maxDistance={190}
      enablePan
      screenSpacePanning
      rotateSpeed={0.28}
      zoomSpeed={0.75}
    />
  )
}

function OrbitRing({ radius, color = '#5e769b' }: { radius: number; color?: string }) {
  const points = useMemo(() => {
    const curve = new THREE.EllipseCurve(0, 0, radius, radius, 0, Math.PI * 2)
    return curve.getPoints(128).map((point) => new THREE.Vector3(point.x, 0, point.y))
  }, [radius])
  return <Line points={points} color={color} lineWidth={0.45} transparent opacity={0.42} />
}

function ObjectSphere({ item }: { item: UniverseObject }) {
  const mesh = useRef<THREE.Mesh>(null)
  const [hovered, setHovered] = useState(false)
  const selectedId = useUniverseStore((state) => state.selectedId)
  const hoveredId = useUniverseStore((state) => state.hoveredId)
  const selectObject = useUniverseStore((state) => state.selectObject)
  const setHoveredStore = useUniverseStore((state) => state.setHovered)
  const showLabels = useUniverseStore((state) => state.showLabels)
  const realisticScale = useUniverseStore((state) => state.realisticScale)
  const selected = selectedId === item.id
  const isHovered = hovered || hoveredId === item.id
  const baseRadius = item.radiusVisual ?? 0.25
  const radius = realisticScale && item.type === 'planet' ? Math.max(baseRadius * 0.28, 0.12) : baseRadius
  const color = planetColors[item.id] ?? item.color ?? '#ffffff'

  useFrame((state, delta) => {
    if (mesh.current) {
      mesh.current.rotation.y += delta * (item.type === 'star' ? 0.08 : 0.18)
      const pulse = selected ? 1.12 + Math.sin(state.clock.elapsedTime * 3) * 0.05 : 1
      mesh.current.scale.lerp(new THREE.Vector3(pulse, pulse, pulse), 0.12)
    }
  })

  return (
    <group position={[item.position.x, item.position.y, item.position.z]}>
      {selected && (
        <mesh>
          <sphereGeometry args={[radius * 1.55, 16, 16]} />
          <meshBasicMaterial color="#82b6ff" transparent opacity={0.12} side={THREE.BackSide} />
        </mesh>
      )}
      <mesh
        ref={mesh}
        onClick={(event) => { event.stopPropagation(); selectObject(item.id) }}
        onPointerEnter={(event) => { event.stopPropagation(); setHovered(true); setHoveredStore(item.id); document.body.style.cursor = 'pointer' }}
        onPointerLeave={() => { setHovered(false); setHoveredStore(null); document.body.style.cursor = 'default' }}
      >
        <sphereGeometry args={[radius, item.type === 'star' ? 24 : 32, item.type === 'star' ? 24 : 32]} />
        {item.type === 'star'
          ? <meshBasicMaterial color={color} />
          : <meshStandardMaterial
              color={color}
              roughness={0.72}
              metalness={0.05}
              emissive={color}
              emissiveIntensity={selected ? 0.38 : item.type === 'planet' ? 0.2 : 0}
            />}
      </mesh>
      {item.id === 'saturn' && (
        <mesh rotation={[Math.PI / 2.35, 0, 0]}>
          <ringGeometry args={[radius * 1.25, radius * 2, 64]} />
          <meshStandardMaterial color="#d9c18b" side={THREE.DoubleSide} transparent opacity={0.72} roughness={0.8} />
        </mesh>
      )}
      {item.id === 'earth' && (
        <mesh>
          <sphereGeometry args={[radius * 1.025, 24, 24]} />
          <meshBasicMaterial color="#69aeff" transparent opacity={0.12} wireframe />
        </mesh>
      )}
      {item.type === 'star' && (
        <pointLight color={item.color ?? '#ffffff'} intensity={item.id === 'sun' ? 4 : 0.12} distance={item.id === 'sun' ? 70 : 5} />
      )}
      {showLabels && (isHovered || selected) && (
        <Html position={[0, radius + 0.55, 0]} center distanceFactor={18} style={{ pointerEvents: 'none' }}>
          <div className="object-label">{item.name}</div>
        </Html>
      )}
    </group>
  )
}

function SolarSystem() {
  const showOrbits = useUniverseStore((state) => state.showOrbits)
  const activeFilters = useUniverseStore((state) => state.activeFilters)
  const solarObjects = catalogue.filter((item) =>
    ['sun', 'planet', 'moon', 'dwarfPlanet'].includes(item.type),
  )
  const visibleObjects = activeFilters.length
    ? solarObjects.filter((item) => activeFilters.includes(item.type))
    : solarObjects

  return (
    <>
      {showOrbits && catalogue
        .filter((item) => item.type === 'planet' || item.type === 'dwarfPlanet')
        .map((item) => <OrbitRing key={item.id} radius={item.orbit?.semiMajorAxis ?? 0} />)}
      {showOrbits && catalogue.filter((item) => item.type === 'moon').map((item) => {
        const parent = catalogue.find((body) => body.id === item.orbit?.parentBody)
        if (!parent || !item.orbit) return null
        return (
          <group key={item.id} position={[parent.position.x, parent.position.y, parent.position.z]}>
            <OrbitRing radius={item.orbit.semiMajorAxis} color="#78879c" />
          </group>
        )
      })}
      {visibleObjects.map((item) => <ObjectSphere key={item.id} item={item} />)}
    </>
  )
}

function Galaxy() {
  const points = useMemo(() => {
    const count = 2600
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const arm = i % 4
      const radius = 5 + Math.pow(Math.random(), 0.72) * 28
      const angle = radius * 0.24 + arm * (Math.PI / 2) + (Math.random() - 0.5) * 0.42
      positions[i * 3] = Math.cos(angle) * radius
      positions[i * 3 + 1] = (Math.random() - 0.5) * (2.2 - radius * 0.035)
      positions[i * 3 + 2] = Math.sin(angle) * radius
      const warmth = 0.65 + Math.random() * 0.35
      colors[i * 3] = warmth
      colors[i * 3 + 1] = 0.72 + Math.random() * 0.28
      colors[i * 3 + 2] = 1
    }
    return { positions, colors }
  }, [])

  const geometry = useMemo(() => {
    const value = new THREE.BufferGeometry()
    value.setAttribute('position', new THREE.BufferAttribute(points.positions, 3))
    value.setAttribute('color', new THREE.BufferAttribute(points.colors, 3))
    return value
  }, [points])

  return (
    <group rotation={[0.18, 0, 0]}>
      <points geometry={geometry}>
        <pointsMaterial size={0.13} vertexColors transparent opacity={0.9} sizeAttenuation depthWrite={false} />
      </points>
      <ObjectSphere item={{ ...catalogue.find((item) => item.id === 'sun')!, id: 'solar-location', name: 'Солнечная система', position: { x: 18, y: 0.2, z: 5 }, radiusVisual: 0.55, type: 'star' }} />
      <Html position={[18, 1.1, 5]} center distanceFactor={20}>
        <div className="galaxy-label"><span>☀</span> Солнечная система</div>
      </Html>
      <mesh>
        <sphereGeometry args={[1.15, 24, 24]} />
        <meshBasicMaterial color="#ffd39a" transparent opacity={0.8} />
      </mesh>
      <pointLight color="#ffd39a" intensity={2} distance={18} />
    </group>
  )
}

function StarsAndConstellations() {
  const activeFilters = useUniverseStore((state) => state.activeFilters)
  const stars = catalogue.filter((item) => item.type === 'star')
  const constellations = catalogue.filter((item) => item.type === 'constellation')
  const visibleStars = activeFilters.length ? stars.filter((item) => activeFilters.includes('star')) : stars
  const visibleConstellations = activeFilters.length ? constellations.filter((item) => activeFilters.includes('constellation')) : constellations

  const orionLines = [
    [-12, 8, -24], [-10, 4, -22], [-13, 2, -25], [-16, 1, -23],
    [-16, 7, -26], [-12, 8, -24], [-15, 3, -25], [-10, 4, -22],
  ].map((point) => new THREE.Vector3(point[0], point[1], point[2]))
  const bigDipperLines = [
    [10, 15, -22], [13, 17, -23], [16, 16, -22], [18, 13, -21],
    [15, 10, -23], [12, 12, -24], [10, 15, -22],
  ].map((point) => new THREE.Vector3(point[0], point[1], point[2]))

  return (
    <>
      {visibleStars.map((item) => <ObjectSphere key={item.id} item={item} />)}
      {visibleConstellations.map((item) => (
        <group
          key={item.id}
          onClick={(event) => { event.stopPropagation(); useUniverseStore.getState().selectObject(item.id) }}
        >
          {item.id === 'orion' && <Line points={orionLines} color="#789ed4" lineWidth={1} transparent opacity={0.72} />}
          {item.id === 'ursa-major' && <Line points={bigDipperLines} color="#789ed4" lineWidth={1} transparent opacity={0.72} />}
          {useUniverseStore.getState().showLabels && (
            <Html position={[item.position.x, item.position.y - 2.2, item.position.z]} center distanceFactor={22}>
              <div className="constellation-label">{item.name}</div>
            </Html>
          )}
        </group>
      ))}
    </>
  )
}

function Exoplanets() {
  const activeFilters = useUniverseStore((state) => state.activeFilters)
  const exoplanets = catalogue.filter((item) => item.type === 'exoplanet')
  const hosts = catalogue.filter((item) => item.id === 'trappist-1' || item.id === 'proxima')
  const visibleHosts = activeFilters.length ? hosts.filter((item) => activeFilters.includes('star')) : hosts
  const visibleExoplanets = activeFilters.length ? exoplanets.filter((item) => activeFilters.includes('exoplanet')) : exoplanets
  return (
    <>
      {visibleHosts.map((item) => <ObjectSphere key={item.id} item={item} />)}
      {visibleExoplanets.map((item) => <ObjectSphere key={item.id} item={item} />)}
    </>
  )
}

export default function UniverseScene() {
  const mode = useUniverseStore((state) => state.mode)

  return (
    <Canvas
      dpr={[1, 1.7]}
      camera={{ position: mode === 'solar' ? [12, 18, 34] : [0, 24, 38], fov: 48, near: 0.1, far: 700 }}
      onPointerMissed={() => useUniverseStore.getState().selectObject(null)}
      gl={{ antialias: true, alpha: false }}
    >
      <color attach="background" args={['#030612']} />
      <fog attach="fog" args={['#030612', 55, 150]} />
      <ambientLight intensity={0.18} />
      <Stars radius={180} depth={90} count={mode === 'galaxy' ? 1300 : 4200} factor={3} saturation={0.45} fade speed={0.35} />
      {mode === 'solar' && <SolarSystem />}
      {mode === 'galaxy' && <Galaxy />}
      {mode === 'stars' && <StarsAndConstellations />}
      {mode === 'exoplanets' && <Exoplanets />}
      <CameraRig />
    </Canvas>
  )
}
