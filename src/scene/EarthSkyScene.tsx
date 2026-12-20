import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { constellationFeatures, constellationObjectId } from '../data/constellationCatalog'
import { useUniverseStore } from '../store/useUniverseStore'
import { localizeConstellationName, type Language } from '../data/localization'

const EYE_HEIGHT = 1.7
const SKY_RADIUS = 88
const STAR_SWEEP_SECONDS = 15 * 60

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
  const material = useRef<THREE.ShaderMaterial>(null)
  useFrame((_, delta) => {
    if (material.current) material.current.uniforms.uTime.value += delta * 0.08
  })

  return (
    <mesh position={[0, EYE_HEIGHT, 0]} raycast={() => null}>
      <sphereGeometry args={[110, 40, 28]} />
      <shaderMaterial
        ref={material}
        side={THREE.BackSide}
        uniforms={{ uTime: { value: 0 } }}
        vertexShader="varying vec3 vDirection; void main() { vDirection = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }"
        fragmentShader="uniform float uTime; varying vec3 vDirection; void main() { float glow = 1.0 - smoothstep(0.0, 0.72, max(vDirection.y, 0.0)); float dusk = exp(-abs(vDirection.y + 0.025) * 20.0); float city = exp(-abs(vDirection.y + 0.035) * 32.0) * (0.6 + 0.4 * sin(vDirection.x * 2.4 + 0.8)); vec3 zenith = vec3(0.004, 0.009, 0.027); vec3 horizon = vec3(0.055, 0.078, 0.115); vec3 sky = mix(zenith, horizon, glow); sky = mix(sky, vec3(0.2, 0.11, 0.12), dusk * 0.42); sky += vec3(0.075, 0.045, 0.028) * city; float cloudBand = 1.0 - smoothstep(0.035, 0.22, abs(vDirection.y - 0.13)); float cloudWave = sin(vDirection.x * 47.0 + sin(vDirection.z * 13.0) * 3.0 + uTime) * sin(vDirection.z * 38.0 - uTime * 0.62); float cloud = smoothstep(0.34, 0.78, cloudWave) * cloudBand * 0.12; sky = mix(sky, vec3(0.34, 0.39, 0.46), cloud); gl_FragColor = vec4(sky, 1.0); }"
      />
    </mesh>
  )
}

function ConstellationSky({ paused, speed, language }: { paused: boolean; speed: number; language: Language }) {
  const skyRef = useRef<THREE.Group>(null)
  const elapsedSeconds = useRef(0)
  const selectedId = useUniverseStore((state) => state.selectedId)
  const showLabels = useUniverseStore((state) => state.showLabels)
  useFrame((state, delta) => {
    if (!skyRef.current) return
    if (!paused) elapsedSeconds.current += delta * speed
    const phase = ((elapsedSeconds.current % STAR_SWEEP_SECONDS) / STAR_SWEEP_SECONDS) * Math.PI * 2
    skyRef.current.rotation.set(Math.sin(phase) * Math.PI / 2, phase, Math.sin(phase * 2) * 0.24)
  })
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
    <group ref={skyRef} position={[0, EYE_HEIGHT, 0]}>
      <points geometry={backgroundStarGeometry} raycast={() => null}>
        <pointsMaterial color="#c6d9f4" size={0.72} sizeAttenuation transparent opacity={0.85} depthWrite={false} />
      </points>
      <points geometry={starGeometry} raycast={() => null}>
        <pointsMaterial color="#dbe9ff" size={0.72} sizeAttenuation transparent opacity={0.9} depthWrite={false} />
      </points>
      {showLabels && constellationFeatures.map((feature) => (
        constellationObjectId(feature.id) === selectedId && (
          <Html key={feature.id} position={skyPoint(feature.segments[0][0], SKY_RADIUS - 1).toArray()} center distanceFactor={95}>
            <div className="sky-constellation-label">{localizeConstellationName(feature.id, feature.name, language)}</div>
          </Html>
        )
      ))}
    </group>
  )
}

const sharedWindowsTextures: THREE.CanvasTexture[] = []
function getWindowsTexture(variant: number) {
  if (sharedWindowsTextures[variant]) return sharedWindowsTextures[variant]
  const canvas = document.createElement('canvas')
  canvas.width = 192
  canvas.height = 384
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Unable to create the city-window texture.')
  let seed = 814 + variant * 193
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }
  context.fillStyle = 'rgba(7, 13, 20, 0.3)'
  for (let x = 0; x < canvas.width; x += 48 + (variant % 2) * 4) {
    context.fillRect(x, 0, 3, canvas.height)
  }
  for (let y = 0; y < 360; y += 24) {
    context.fillStyle = 'rgba(7, 13, 20, 0.38)'
    context.fillRect(0, y, canvas.width, 2)
  }
  for (let y = 9; y < 380; y += 24) {
    for (let x = 8; x < 188; x += 24) {
      context.globalAlpha = 0.72
      context.strokeStyle = '#09111b'
      context.lineWidth = 2
      context.strokeRect(x, y, 15, 17)
      if (random() > 0.58) {
        context.fillStyle = random() > 0.22 ? '#bd9862' : '#789bb5'
        context.globalAlpha = 0.35 + random() * 0.55
        context.fillRect(x + 2, y + 2, 11, 12)
        context.globalAlpha = 0.32
        context.fillStyle = '#f6d69d'
        context.fillRect(x + 2, y + 2, 11, 1)
      }
      if (random() > 0.84) {
        context.globalAlpha = 0.76
        context.fillStyle = '#28333a'
        context.fillRect(x - 2, y + 16, 19, 2)
        context.fillRect(x - 2, y + 16, 2, 8)
        context.fillRect(x + 15, y + 16, 2, 8)
      }
    }
  }
  context.globalAlpha = 0.84
  context.fillStyle = '#121d25'
  context.fillRect(0, 342, canvas.width, 42)
  for (let x = 8; x < 188; x += 30) {
    context.fillStyle = random() > 0.6 ? 'rgba(179, 147, 92, 0.68)' : 'rgba(83, 125, 145, 0.55)'
    context.fillRect(x, 346, 21, 33)
    context.fillStyle = '#17242b'
    context.fillRect(x + 9, 346, 2, 33)
  }
  context.globalAlpha = 1
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  sharedWindowsTextures[variant] = texture
  return texture
}

let sharedPavingTexture: THREE.CanvasTexture | null = null
function getPavingTexture() {
  if (sharedPavingTexture) return sharedPavingTexture
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Unable to create the paving texture.')
  context.fillStyle = '#252b2e'
  context.fillRect(0, 0, canvas.width, canvas.height)

  let seed = 927
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }
  for (let row = 0; row < 10; row++) {
    const offset = row % 2 ? -32 : 0
    for (let column = -1; column < 5; column++) {
      const x = column * 64 + offset
      const y = row * 26
      const shade = 43 + Math.floor(random() * 24)
      context.fillStyle = `rgb(${shade}, ${shade + 2}, ${shade + 3})`
      context.fillRect(x + 1, y + 1, 62, 24)
      context.fillStyle = 'rgba(190, 201, 202, 0.045)'
      context.fillRect(x + 3, y + 3, 58, 1)
    }
  }
  for (let speck = 0; speck < 2400; speck++) {
    const shade = random() > 0.5 ? 210 : 5
    context.fillStyle = `rgba(${shade}, ${shade}, ${shade}, ${random() * 0.09})`
    context.fillRect(random() * canvas.width, random() * canvas.height, 1, 1)
  }
  sharedPavingTexture = new THREE.CanvasTexture(canvas)
  sharedPavingTexture.colorSpace = THREE.SRGBColorSpace
  sharedPavingTexture.wrapS = THREE.RepeatWrapping
  sharedPavingTexture.wrapT = THREE.RepeatWrapping
  sharedPavingTexture.repeat.set(3, 20)
  sharedPavingTexture.anisotropy = 8
  return sharedPavingTexture
}

let sharedAsphaltTexture: THREE.CanvasTexture | null = null
function getAsphaltTexture() {
  if (sharedAsphaltTexture) return sharedAsphaltTexture
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Unable to create the asphalt texture.')
  context.fillStyle = '#24292c'
  context.fillRect(0, 0, canvas.width, canvas.height)
  let seed = 1529
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }
  for (let speck = 0; speck < 14000; speck++) {
    const shade = random() > 0.5 ? 195 : 8
    context.fillStyle = `rgba(${shade}, ${shade}, ${shade}, ${random() * 0.12})`
    const size = random() > 0.985 ? 2 : 1
    context.fillRect(random() * canvas.width, random() * canvas.height, size, size)
  }
  sharedAsphaltTexture = new THREE.CanvasTexture(canvas)
  sharedAsphaltTexture.colorSpace = THREE.SRGBColorSpace
  sharedAsphaltTexture.wrapS = THREE.RepeatWrapping
  sharedAsphaltTexture.wrapT = THREE.RepeatWrapping
  sharedAsphaltTexture.repeat.set(8, 1)
  sharedAsphaltTexture.anisotropy = 4
  return sharedAsphaltTexture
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

function StreetCar({ position, color, rotation = 0 }: {
  position: [number, number, number]
  color: string
  rotation?: number
}) {
  const wheels: Array<[number, number, number]> = [
    [-1.28, 0.34, -0.88], [-1.28, 0.34, 0.88], [1.28, 0.34, -0.88], [1.28, 0.34, 0.88],
  ]

  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 0.62, 0]} castShadow>
        <boxGeometry args={[4.3, 0.72, 1.78]} />
        <meshStandardMaterial color={color} metalness={0.48} roughness={0.42} />
      </mesh>
      <mesh position={[-0.12, 1.12, 0]} castShadow>
        <boxGeometry args={[2.35, 0.63, 1.42]} />
        <meshStandardMaterial color="#15222b" metalness={0.32} roughness={0.28} />
      </mesh>
      {wheels.map(([x, y, z], index) => (
        <mesh key={index} position={[x, y, z]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.34, 0.34, 0.16, 12]} />
          <meshStandardMaterial color="#101316" roughness={0.94} />
        </mesh>
      ))}
      {[-0.57, 0.57].map((z) => (
        <group key={z}>
          <mesh position={[2.16, 0.66, z]}>
            <boxGeometry args={[0.035, 0.18, 0.3]} />
            <meshBasicMaterial color="#fff1c4" />
          </mesh>
          <mesh position={[-2.16, 0.68, z]}>
            <boxGeometry args={[0.035, 0.16, 0.28]} />
            <meshBasicMaterial color="#d34d40" />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function StreetSign({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.65, 0]}>
        <cylinderGeometry args={[0.045, 0.06, 3.3, 8]} />
        <meshStandardMaterial color="#59666a" metalness={0.65} roughness={0.48} />
      </mesh>
      <mesh position={[0, 2.85, 0.05]}>
        <boxGeometry args={[0.95, 0.78, 0.12]} />
        <meshStandardMaterial color="#b14e48" roughness={0.72} />
      </mesh>
      <mesh position={[0, 2.85, 0.12]}>
        <boxGeometry args={[0.79, 0.62, 0.035]} />
        <meshStandardMaterial color="#e5e3d8" roughness={0.82} />
      </mesh>
      <mesh position={[0, 2.85, 0.15]}>
        <boxGeometry args={[0.48, 0.045, 0.02]} />
        <meshBasicMaterial color="#4c6672" />
      </mesh>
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

function CityBuilding({ position, width, height, depth, variant }: {
  position: [number, number, number]
  width: number
  height: number
  depth: number
  variant: number
}) {
  const windows = useMemo(() => getWindowsTexture(variant), [variant])
  const wallColors = ['#182332', '#24272d', '#202c31', '#292733']
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]} castShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial color={wallColors[variant % wallColors.length]} roughness={0.95} />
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
  const paving = useMemo(getPavingTexture, [])
  const asphalt = useMemo(getAsphaltTexture, [])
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
  const pathSegments: Array<[number, number]> = [[-21, 62], [-67.5, 7]]
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.16, -24]} receiveShadow>
        <planeGeometry args={[140, 150]} />
        <meshStandardMaterial color="#1c2a22" emissive="#111a13" emissiveIntensity={0.62} roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, -58]} receiveShadow>
        <planeGeometry args={[140, 12]} />
        <meshStandardMaterial map={asphalt} color="#b4b6b5" roughness={0.98} />
      </mesh>
      {[-50.5, -65.5].map((z) => (
        <mesh key={z} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.073, z]} receiveShadow>
          <planeGeometry args={[140, 3]} />
          <meshStandardMaterial map={paving} color="#c2c1b9" roughness={0.94} />
        </mesh>
      ))}
      {[-52, -64].map((z) => (
        <mesh key={z} position={[0, -0.015, z]} receiveShadow>
          <boxGeometry args={[140, 0.18, 0.18]} />
          <meshStandardMaterial color="#757b79" roughness={0.82} />
        </mesh>
      ))}
      {pathSegments.map(([z, length]) => (
        <mesh key={z} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.018, z]} receiveShadow>
          <planeGeometry args={[3.55, length]} />
          <meshStandardMaterial map={paving} color="#d0cec5" roughness={0.94} />
        </mesh>
      ))}
      {[-2, 2].map((x) => (
        <mesh key={x} position={[x, -0.015, -30]} receiveShadow>
          <boxGeometry args={[0.16, 0.16, 84]} />
          <meshStandardMaterial color="#6e7777" roughness={0.86} />
        </mesh>
      ))}
      {Array.from({ length: 16 }, (_, index) => (
        <mesh key={`lane-${index}`} position={[-52.5 + index * 7, -0.068, -58]}>
          <boxGeometry args={[3.2, 0.012, 0.12]} />
          <meshBasicMaterial color="#bcb7a5" transparent opacity={0.62} />
        </mesh>
      ))}
      {Array.from({ length: 7 }, (_, index) => (
        <mesh key={`crosswalk-${index}`} position={[0, -0.067, -53.1 - index * 1.45]}>
          <boxGeometry args={[4.5, 0.014, 0.28]} />
          <meshBasicMaterial color="#d0cec4" transparent opacity={0.74} />
        </mesh>
      ))}
      {trees.map(([x, y, z, scale], index) => <Tree key={index} position={[x, y, z]} scale={scale} />)}
      <Bench position={[-2.8, 0, -5.2]} rotation={Math.PI / 2} />
      <Bench position={[2.8, 0, -9]} rotation={-Math.PI / 2} />
      <ParkLamp position={[-2.4, 0, -6]} />
      <ParkLamp position={[2.4, 0, -18]} />
      <ParkLamp position={[-2.4, 0, -31]} />
      <ParkLamp position={[-28, 0, -51.5]} />
      <ParkLamp position={[28, 0, -64.5]} />
      <StreetCar position={[-16, 0, -60]} color="#384c55" />
      <StreetCar position={[17, 0, -55]} color="#594a40" rotation={Math.PI} />
      <StreetSign position={[5, 0, -50]} />
      {buildings.map(([x, y, z, width, height], index) => (
        <CityBuilding key={index} position={[x, y, z]} width={width} height={height} depth={7 + (index % 3)} variant={index % 4} />
      ))}
      <hemisphereLight args={['#9bb2d7', '#101412', 0.42]} />
      <ambientLight intensity={0.3} />
    </group>
  )
}

export default function EarthSkyScene({ paused, speed, language }: { paused: boolean; speed: number; language: Language }) {
  return (
    <group>
      <NightSky />
      <ParkEnvironment />
      <ConstellationSky paused={paused} speed={speed} language={language} />
    </group>
  )
}
