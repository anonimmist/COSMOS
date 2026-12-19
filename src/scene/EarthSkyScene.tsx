import { Html, Line } from '@react-three/drei'
import { useMemo } from 'react'
import * as THREE from 'three'
import { constellationFeatures, constellationObjectId } from '../data/constellationCatalog'
import { useUniverseStore } from '../store/useUniverseStore'

const EYE_HEIGHT = 1.7
const SKY_RADIUS = 88

function skyPoint([longitude, latitude]: number[], radius = SKY_RADIUS) {
  const rightAscension = THREE.MathUtils.degToRad((longitude + 360) % 360)
  const declination = THREE.MathUtils.degToRad(latitude)
  return new THREE.Vector3(
    radius * Math.cos(declination) * Math.sin(rightAscension),
    radius * Math.sin(declination),
    -radius * Math.cos(declination) * Math.cos(rightAscension),
  )
}

function NightSky() {
  return (
    <mesh position={[0, EYE_HEIGHT, 0]} raycast={() => null}>
      <sphereGeometry args={[110, 40, 28]} />
      <shaderMaterial
        side={THREE.BackSide}
        vertexShader="varying vec3 vDirection; void main() { vDirection = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }"
        fragmentShader="varying vec3 vDirection; void main() { float glow = 1.0 - smoothstep(0.0, 0.72, max(vDirection.y, 0.0)); vec3 zenith = vec3(0.004, 0.009, 0.027); vec3 horizon = vec3(0.055, 0.078, 0.115); gl_FragColor = vec4(mix(zenith, horizon, glow), 1.0); }"
      />
    </mesh>
  )
}

function ConstellationSky() {
  const selectedId = useUniverseStore((state) => state.selectedId)
  const showLabels = useUniverseStore((state) => state.showLabels)
  const selectObject = useUniverseStore((state) => state.selectObject)
  const starGeometry = useMemo(() => {
    const positions = new Map<string, THREE.Vector3>()
    constellationFeatures.forEach((feature) => {
      feature.segments.flat().forEach((point) => positions.set(point.join(','), skyPoint(point, SKY_RADIUS - 0.3)))
    })
    const geometry = new THREE.BufferGeometry()
    geometry.setFromPoints([...positions.values()])
    return geometry
  }, [])
  const backgroundStarGeometry = useMemo(() => {
    const count = 1450
    const positions = new Float32Array(count * 3)
    let seed = 907
    const random = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0
      return seed / 4294967296
    }
    for (let index = 0; index < count; index++) {
      const vertical = random() * 2 - 1
      const angle = random() * Math.PI * 2
      const horizontal = Math.sqrt(1 - vertical * vertical)
      positions[index * 3] = SKY_RADIUS * horizontal * Math.cos(angle)
      positions[index * 3 + 1] = SKY_RADIUS * vertical
      positions[index * 3 + 2] = SKY_RADIUS * horizontal * Math.sin(angle)
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return geometry
  }, [])

  return (
    <group position={[0, EYE_HEIGHT, 0]}>
      <points geometry={backgroundStarGeometry} raycast={() => null}>
        <pointsMaterial color="#c6d9f4" size={0.72} sizeAttenuation transparent opacity={0.85} depthWrite={false} />
      </points>
      <points geometry={starGeometry} raycast={() => null}>
        <pointsMaterial color="#dbe9ff" size={0.72} sizeAttenuation transparent opacity={0.9} depthWrite={false} />
      </points>
      {constellationFeatures.map((feature) => {
        const id = constellationObjectId(feature.id)
        const selected = id === selectedId
        return (
          <group key={feature.id}>
            {feature.segments.map((segment, index) => (
              <Line
                key={`${feature.id}-${index}`}
                points={segment.map((point) => skyPoint(point))}
                color={selected ? '#b5e3ff' : '#7395c3'}
                lineWidth={selected ? 1.4 : 0.55}
                transparent
                opacity={selected ? 0.95 : 0.3}
                onClick={(event) => {
                  event.stopPropagation()
                  selectObject(id)
                }}
              />
            ))}
            {showLabels && selected && (
              <Html position={skyPoint(feature.segments[0][0], SKY_RADIUS - 1).toArray()} center distanceFactor={95}>
                <div className="sky-constellation-label">{feature.name}</div>
              </Html>
            )}
          </group>
        )
      })}
    </group>
  )
}

let sharedWindowsTexture: THREE.CanvasTexture | null = null
function getWindowsTexture() {
  if (sharedWindowsTexture) return sharedWindowsTexture
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 256
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Unable to create the city-window texture.')
  let seed = 814
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }
  for (let y = 8; y < 250; y += 14) {
    for (let x = 7; x < 124; x += 13) {
      if (random() > 0.58) {
        context.fillStyle = random() > 0.22 ? '#bd9862' : '#789bb5'
        context.globalAlpha = 0.28 + random() * 0.48
        context.fillRect(x, y, 5, 7)
      }
    }
  }
  context.globalAlpha = 1
  sharedWindowsTexture = new THREE.CanvasTexture(canvas)
  sharedWindowsTexture.colorSpace = THREE.SRGBColorSpace
  return sharedWindowsTexture
}

function Tree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.8, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.25, 3.6, 8]} />
        <meshStandardMaterial color="#493a31" emissive="#19120e" emissiveIntensity={0.65} roughness={1} />
      </mesh>
      <mesh position={[0, 3.9, 0]} castShadow>
        <sphereGeometry args={[1.45, 10, 8]} />
        <meshStandardMaterial color="#1e4034" emissive="#09130e" emissiveIntensity={0.85} roughness={1} />
      </mesh>
      <mesh position={[-0.8, 4.35, 0.25]} castShadow>
        <sphereGeometry args={[0.92, 9, 7]} />
        <meshStandardMaterial color="#285141" emissive="#0a160f" emissiveIntensity={0.8} roughness={1} />
      </mesh>
      <mesh position={[0.75, 4.15, -0.2]} castShadow>
        <sphereGeometry args={[1.05, 9, 7]} />
        <meshStandardMaterial color="#315a45" emissive="#0c1a12" emissiveIntensity={0.8} roughness={1} />
      </mesh>
    </group>
  )
}

function Bench({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {[0, 1, 2].map((index) => (
        <mesh key={`seat-${index}`} position={[0, 0.55, (index - 1) * 0.18]} castShadow>
          <boxGeometry args={[1.8, 0.08, 0.14]} />
          <meshStandardMaterial color="#75533b" roughness={0.82} />
        </mesh>
      ))}
      {[0, 1, 2].map((index) => (
        <mesh key={`back-${index}`} position={[0, 0.95 + index * 0.14, -0.31]} castShadow>
          <boxGeometry args={[1.8, 0.09, 0.08]} />
          <meshStandardMaterial color="#805b40" roughness={0.82} />
        </mesh>
      ))}
      {[-0.7, 0.7].map((x) => (
        <mesh key={x} position={[x, 0.28, 0]} castShadow>
          <boxGeometry args={[0.09, 0.55, 0.55]} />
          <meshStandardMaterial color="#424b4c" metalness={0.42} roughness={0.62} />
        </mesh>
      ))}
    </group>
  )
}

function ParkLamp({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 2.2, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.09, 4.4, 8]} />
        <meshStandardMaterial color="#303b43" metalness={0.72} roughness={0.48} />
      </mesh>
      <mesh position={[0, 4.42, 0]} castShadow>
        <boxGeometry args={[0.5, 0.16, 0.5]} />
        <meshStandardMaterial color="#b69a64" emissive="#ce9854" emissiveIntensity={1.4} />
      </mesh>
      <pointLight position={[0, 4.1, 0]} color="#ffc879" intensity={2.2} distance={15} decay={2} />
    </group>
  )
}

function CityBuilding({ position, width, height, depth }: {
  position: [number, number, number]
  width: number
  height: number
  depth: number
}) {
  const windows = useMemo(getWindowsTexture, [])
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]} castShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial color="#182332" roughness={0.95} />
      </mesh>
      <mesh position={[0, height / 2, depth / 2 + 0.012]}>
        <planeGeometry args={[width * 0.86, height * 0.9]} />
        <meshBasicMaterial map={windows} transparent depthWrite={false} />
      </mesh>
      <mesh position={[0, height + 0.12, 0]}>
        <boxGeometry args={[width * 0.52, 0.24, depth * 0.65]} />
        <meshStandardMaterial color="#202d3d" roughness={0.9} />
      </mesh>
    </group>
  )
}

function ParkEnvironment() {
  const trees: Array<[number, number, number, number]> = [
    [-2.9, 0, -5.5, 0.88], [2.9, 0, -6.5, 0.9], [-4.4, 0, -12, 0.95], [4.7, 0, -14, 1],
    [-10, 0, -28, 1], [11, 0, -30, 1.08], [-17, 0, -40, 1.15], [18, 0, -42, 1],
    [-28, 0, -26, 1.3], [29, 0, -30, 1.25], [-38, 0, -12, 1.25], [39, 0, -16, 1.25],
  ]
  const buildings: Array<[number, number, number, number, number]> = [
    [-52, 0, -92, 10, 18], [-40, 0, -96, 11, 27], [-27, 0, -94, 10, 21],
    [-14, 0, -100, 11, 15], [14, 0, -98, 12, 20], [28, 0, -94, 11, 26],
    [42, 0, -97, 10, 19], [55, 0, -101, 9, 23],
  ]
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.16, -24]} receiveShadow>
        <planeGeometry args={[140, 150]} />
        <meshStandardMaterial color="#1c2a22" emissive="#111a13" emissiveIntensity={0.62} roughness={1} />
      </mesh>
      <mesh position={[0, -0.075, -30]} receiveShadow>
        <boxGeometry args={[4.2, 0.16, 84]} />
        <meshStandardMaterial color="#4c504d" emissive="#202321" emissiveIntensity={0.55} roughness={0.94} />
      </mesh>
      <mesh position={[0, 0.015, -30]} receiveShadow>
        <boxGeometry args={[3.55, 0.025, 82]} />
        <meshStandardMaterial color="#676861" emissive="#292a24" emissiveIntensity={0.58} roughness={0.9} />
      </mesh>
      {trees.map(([x, y, z, scale], index) => <Tree key={index} position={[x, y, z]} scale={scale} />)}
      <Bench position={[-2.8, 0, -5.2]} rotation={Math.PI / 2} />
      <Bench position={[2.8, 0, -9]} rotation={-Math.PI / 2} />
      <ParkLamp position={[-2.4, 0, -6]} />
      <ParkLamp position={[2.4, 0, -18]} />
      <ParkLamp position={[-2.4, 0, -31]} />
      {buildings.map(([x, y, z, width, height], index) => (
        <CityBuilding key={index} position={[x, y, z]} width={width} height={height} depth={7 + (index % 3)} />
      ))}
      <hemisphereLight args={['#9bb2d7', '#101412', 0.42]} />
      <ambientLight intensity={0.3} />
    </group>
  )
}

export default function EarthSkyScene() {
  return (
    <group>
      <NightSky />
      <ParkEnvironment />
      <ConstellationSky />
    </group>
  )
}
