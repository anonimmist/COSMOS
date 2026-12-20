import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Html, Line, OrbitControls, Stars } from '@react-three/drei'
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import landPolygonsUrl from '../data/land-polygons.json?url'
import type { UniverseObject } from '../types/object'
import { useUniverseStore, type CameraPreset, type ViewMode } from '../store/useUniverseStore'
import { objectCatalogue as catalogue } from '../data/objectCatalog'
import { localizeObject, type Language } from '../data/localization'

const EarthSkyScene = lazy(() => import('./EarthSkyScene'))

const planetColors: Record<string, string> = {
  mercury: '#928b82',
  venus: '#d8b77c',
  earth: '#287c9e',
  mars: '#b85f46',
  jupiter: '#d1b695',
  saturn: '#cfc29e',
  uranus: '#91c4c9',
  neptune: '#3e6397',
}

type LandCoordinate = number[]
type LandPolygon = LandCoordinate[][]

interface EarthTextures {
  map: THREE.CanvasTexture
  bump: THREE.CanvasTexture
  clouds: THREE.CanvasTexture
  nightLights: THREE.CanvasTexture
}

let landPolygonsPromise: Promise<LandPolygon[]> | null = null
function getLandPolygons() {
  landPolygonsPromise ??= fetch(landPolygonsUrl).then((response) => {
    if (!response.ok) throw new Error(`Unable to load Earth coastline data (${response.status}).`)
    return response.json() as Promise<{ polygons: LandPolygon[] }>
  }).then((data) => data.polygons)
  return landPolygonsPromise
}

function makeCanvas(width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Unable to create a 2D canvas context for Earth textures.')
  return { canvas, context }
}

function traceLandPolygon(context: CanvasRenderingContext2D, polygon: LandPolygon, width: number, height: number) {
  context.beginPath()
  polygon.forEach((ring) => {
    ring.forEach(([longitude, latitude], index) => {
      const x = ((longitude + 180) / 360) * width
      const y = ((90 - latitude) / 180) * height
      if (index === 0) context.moveTo(x, y)
      else context.lineTo(x, y)
    })
    context.closePath()
  })
}

async function createEarthTextures(): Promise<EarthTextures> {
  const landPolygons = await getLandPolygons()
  const width = 1024
  const height = 512
  const { canvas: surfaceCanvas, context: surface } = makeCanvas(width, height)
  const { canvas: heightCanvas, context: heightContext } = makeCanvas(width, height)
  const ocean = surface.createLinearGradient(0, 0, 0, height)
  ocean.addColorStop(0, '#0c3465')
  ocean.addColorStop(0.52, '#12618a')
  ocean.addColorStop(1, '#071d42')
  surface.fillStyle = ocean
  surface.fillRect(0, 0, width, height)
  heightContext.fillStyle = '#14232a'
  heightContext.fillRect(0, 0, width, height)

  let seed = 41
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }

  const { canvas: reliefCanvas, context: reliefContext } = makeCanvas(128, 128)
  for (let patch = 0; patch < 420; patch++) {
    reliefContext.fillStyle = random() > 0.5
      ? `rgba(225, 214, 159, ${random() * 0.13})`
      : `rgba(19, 50, 36, ${random() * 0.14})`
    reliefContext.beginPath()
    reliefContext.ellipse(
      random() * reliefCanvas.width,
      random() * reliefCanvas.height,
      2 + random() * 16,
      2 + random() * 9,
      random() * Math.PI,
      0,
      Math.PI * 2,
    )
    reliefContext.fill()
  }
  const reliefPattern = surface.createPattern(reliefCanvas, 'repeat')
  if (!reliefPattern) throw new Error('Unable to create the Earth terrain pattern.')

  landPolygons.forEach((polygon) => {
    const coordinates = polygon.flat()
    const bounds = coordinates.reduce((result, [longitude, latitude]) => ({
      north: Math.max(result.north, latitude),
      south: Math.min(result.south, latitude),
      west: Math.min(result.west, longitude),
      east: Math.max(result.east, longitude),
      latitudeTotal: result.latitudeTotal + latitude,
    }), { north: -90, south: 90, west: 180, east: -180, latitudeTotal: 0 })
    const { north, south } = bounds
    const averageLatitude = bounds.latitudeTotal / coordinates.length
    const absoluteLatitude = Math.abs(averageLatitude)
    const top = ((90 - north) / 180) * height
    const bottom = ((90 - south) / 180) * height
    const left = ((bounds.west + 180) / 360) * width
    const right = ((bounds.east + 180) / 360) * width
    const polar = absoluteLatitude >= 67
    const palette = polar
      ? ['#dbe7e5', '#f0f1e9', '#b9cccb']
      : absoluteLatitude < 20
        ? ['#5b8049', '#a28d58', '#46734b']
        : absoluteLatitude < 42
          ? ['#847c4e', '#a49a64', '#54784c']
          : ['#547746', '#8e9b64', '#426b4a']

    surface.save()
    traceLandPolygon(surface, polygon, width, height)
    surface.clip('evenodd')
    const land = surface.createLinearGradient(0, top, 0, Math.max(bottom, top + 1))
    land.addColorStop(0, palette[0])
    land.addColorStop(0.5, palette[1])
    land.addColorStop(1, palette[2])
    surface.fillStyle = land
    surface.fillRect(left, top, Math.max(1, right - left), Math.max(1, bottom - top))
    surface.globalAlpha = 0.85
    surface.fillStyle = reliefPattern
    surface.fillRect(left, top, Math.max(1, right - left), Math.max(1, bottom - top))
    surface.globalAlpha = 1
    surface.restore()
    traceLandPolygon(surface, polygon, width, height)
    surface.strokeStyle = polar ? 'rgba(236, 244, 241, 0.7)' : 'rgba(182, 199, 144, 0.55)'
    surface.lineWidth = 0.65
    surface.stroke()

    traceLandPolygon(heightContext, polygon, width, height)
    heightContext.fillStyle = polar ? '#deded4' : '#a9b19a'
    heightContext.fill('evenodd')
    heightContext.strokeStyle = polar ? '#ecece4' : '#d1cdb5'
    heightContext.lineWidth = 0.7
    heightContext.stroke()
  })

  const arcticIce = surface.createLinearGradient(0, 0, 0, 28)
  arcticIce.addColorStop(0, 'rgba(220, 239, 244, 0.72)')
  arcticIce.addColorStop(1, 'rgba(220, 239, 244, 0)')
  surface.fillStyle = arcticIce
  surface.fillRect(0, 0, width, 28)
  const antarcticSeaIce = surface.createLinearGradient(0, height - 42, 0, height)
  antarcticSeaIce.addColorStop(0, 'rgba(216, 233, 236, 0)')
  antarcticSeaIce.addColorStop(1, 'rgba(216, 233, 236, 0.68)')
  surface.fillStyle = antarcticSeaIce
  surface.fillRect(0, height - 42, width, 42)

  const cloudResult = makeCanvas(width, height)
  let cloudSeed = 127
  const cloudRandom = () => {
    cloudSeed = (cloudSeed * 1664525 + 1013904223) >>> 0
    return cloudSeed / 4294967296
  }
  for (let i = 0; i < 150; i++) {
    const x = cloudRandom() * width
    const y = cloudRandom() * height
    const length = 12 + cloudRandom() * 80
    cloudResult.context.beginPath()
    cloudResult.context.moveTo(x, y)
    cloudResult.context.bezierCurveTo(
      x + length * 0.25, y - 10 + cloudRandom() * 20,
      x + length * 0.7, y - 8 + cloudRandom() * 16,
      x + length, y - 4 + cloudRandom() * 8,
    )
    cloudResult.context.strokeStyle = `rgba(235, 246, 255, ${0.08 + cloudRandom() * 0.16})`
    cloudResult.context.lineWidth = 1 + cloudRandom() * 4
    cloudResult.context.lineCap = 'round'
    cloudResult.context.stroke()
  }

  const nightLightsResult = makeCanvas(width, height)
  const cities: Array<[number, number, number, number]> = [
    [-74, 41, 22, 0.82], [-118, 34, 24, 0.86], [-99, 19, 18, 0.72], [-46, -23, 18, 0.68],
    [-0.1, 51.5, 23, 0.86], [2.35, 48.9, 15, 0.68], [31.2, 30, 20, 0.74], [28.9, 41, 18, 0.7],
    [37.6, 55.8, 24, 0.78], [77.2, 28.6, 25, 0.84], [72.9, 19.1, 26, 0.8], [116.4, 39.9, 25, 0.88],
    [121.5, 31.2, 23, 0.84], [139.7, 35.7, 28, 0.94], [127, 37.6, 18, 0.72], [103.8, 1.3, 18, 0.78],
    [151.2, -33.9, 17, 0.72], [18.4, -33.9, 16, 0.68], [3.4, 6.5, 15, 0.64], [44.4, 33.3, 20, 0.72],
    [120.9, 14.6, 18, 0.76], [100.5, 13.8, 17, 0.7], [126.9, 37.5, 15, 0.68], [13.4, 52.5, 15, 0.68],
  ]
  cities.forEach(([longitude, latitude, radius, intensity]) => {
    const x = ((longitude + 180) / 360) * width
    const y = ((90 - latitude) / 180) * height
    const glow = nightLightsResult.context.createRadialGradient(x, y, 0, x, y, radius)
    glow.addColorStop(0, `rgba(255, 190, 110, ${intensity})`)
    glow.addColorStop(0.18, `rgba(255, 162, 76, ${intensity * 0.7})`)
    glow.addColorStop(1, 'rgba(255, 143, 64, 0)')
    nightLightsResult.context.fillStyle = glow
    nightLightsResult.context.fillRect(x - radius, y - radius, radius * 2, radius * 2)
    for (let point = 0; point < 18; point++) {
      const offsetX = (Math.sin(point * 17.13 + longitude) * radius * 0.72)
      const offsetY = (Math.cos(point * 7.79 + latitude) * radius * 0.48)
      nightLightsResult.context.fillStyle = `rgba(255, 205, 143, ${intensity * (0.18 + (point % 4) * 0.08)})`
      nightLightsResult.context.fillRect(x + offsetX, y + offsetY, 1.3, 1.3)
    }
  })

  const map = new THREE.CanvasTexture(surfaceCanvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.wrapS = THREE.RepeatWrapping
  map.anisotropy = 4
  const bump = new THREE.CanvasTexture(heightCanvas)
  bump.wrapS = THREE.RepeatWrapping
  bump.anisotropy = 4
  const clouds = new THREE.CanvasTexture(cloudResult.canvas)
  clouds.colorSpace = THREE.SRGBColorSpace
  clouds.wrapS = THREE.RepeatWrapping
  clouds.anisotropy = 4
  const nightLights = new THREE.CanvasTexture(nightLightsResult.canvas)
  nightLights.colorSpace = THREE.SRGBColorSpace
  nightLights.wrapS = THREE.RepeatWrapping
  nightLights.anisotropy = 4
  return { map, bump, clouds, nightLights }
}

let sharedEarthTextures: Promise<EarthTextures> | null = null
function getEarthTextures() {
  sharedEarthTextures ??= createEarthTextures()
  return sharedEarthTextures
}

function useEarthTextures() {
  const [textures, setTextures] = useState<EarthTextures | null>(null)
  const [error, setError] = useState<Error | null>(null)
  useEffect(() => {
    let active = true
    void getEarthTextures().then(
      (loadedTextures) => { if (active) setTextures(loadedTextures) },
      (cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause : new Error('Unable to load Earth textures.'))
      },
    )
    return () => { active = false }
  }, [])
  if (error) throw error
  return textures
}

const giantPlanetPalettes: Record<string, string[]> = {
  jupiter: ['#b88d70', '#e3ceb0', '#9c745d', '#d2b898', '#ead9bc', '#b08b70'],
  saturn: ['#b6a47e', '#e4d7b6', '#c4b38f', '#d6c9a8', '#eee2c6'],
  uranus: ['#78aeb7', '#9cc9ce', '#6fa4af', '#a8d1d2', '#87bbc2'],
  neptune: ['#284b7d', '#4774a8', '#31598e', '#5880ae', '#244675'],
}

const giantPlanetTextures: Record<string, THREE.CanvasTexture> = {}
const rockyPlanetTextures: Record<string, THREE.CanvasTexture> = {}
let saturnRingTexture: THREE.CanvasTexture | null = null
let sunGlowTexture: THREE.CanvasTexture | null = null

function createGiantPlanetTexture(id: string) {
  const { canvas, context } = makeCanvas(1024, 512)
  const palette = giantPlanetPalettes[id]
  const base = context.createLinearGradient(0, 0, 0, canvas.height)
  base.addColorStop(0, palette[0])
  base.addColorStop(0.5, palette[1])
  base.addColorStop(1, palette[0])
  context.fillStyle = base
  context.fillRect(0, 0, canvas.width, canvas.height)

  let seed = id.length * 313
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }
  for (let band = 0; band < 76; band++) {
    const y = (band / 76) * canvas.height + random() * 4
    const bandHeight = 2 + random() * (id === 'jupiter' ? 13 : 10)
    context.globalAlpha = 0.1 + random() * 0.24
    context.fillStyle = palette[Math.floor(random() * palette.length)]
    context.fillRect(0, y, canvas.width, bandHeight)
    context.globalAlpha = 0.13
    context.strokeStyle = palette[Math.floor(random() * palette.length)]
    context.lineWidth = 1 + random() * 3
    context.beginPath()
    context.moveTo(0, y + bandHeight)
    context.bezierCurveTo(canvas.width * 0.28, y - 4, canvas.width * 0.68, y + bandHeight + 5, canvas.width, y + bandHeight - 2)
    context.stroke()
  }

  if (id === 'jupiter') {
    const storm = context.createRadialGradient(724, 296, 3, 724, 296, 53)
    storm.addColorStop(0, '#b47760')
    storm.addColorStop(0.72, '#c48b70')
    storm.addColorStop(1, 'rgba(177, 127, 99, 0)')
    context.globalAlpha = 0.8
    context.fillStyle = storm
    context.beginPath()
    context.ellipse(724, 296, 64, 31, -0.08, 0, Math.PI * 2)
    context.fill()
    context.globalAlpha = 0.28
    context.strokeStyle = '#f0d7b9'
    context.lineWidth = 2
    context.beginPath()
    context.ellipse(724, 296, 49, 18, -0.08, 0, Math.PI * 2)
    context.stroke()
  } else if (id === 'saturn') {
    context.globalAlpha = 0.16
    context.fillStyle = '#f1e4c4'
    context.beginPath()
    context.ellipse(320, 248, 28, 17, 0, 0, Math.PI * 2)
    context.fill()
  }
  context.globalAlpha = 1

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.RepeatWrapping
  texture.anisotropy = 4
  return texture
}

function getGiantPlanetTexture(id: string) {
  giantPlanetTextures[id] ??= createGiantPlanetTexture(id)
  return giantPlanetTextures[id]
}

function GiantPlanetMaterial({ id, selected }: { id: string; selected: boolean }) {
  const texture = useMemo(() => getGiantPlanetTexture(id), [id])
  return (
    <meshStandardMaterial
      map={texture}
      roughness={0.88}
      metalness={0}
      emissive={planetColors[id]}
      emissiveIntensity={selected ? 0.1 : 0.025}
    />
  )
}

function createRockyPlanetTexture(id: string) {
  const { canvas, context } = makeCanvas(1024, 512)
  const mars = id === 'mars'
  const base = context.createLinearGradient(0, 0, 0, canvas.height)
  if (mars) {
    base.addColorStop(0, '#9d4b35')
    base.addColorStop(0.48, '#c16b49')
    base.addColorStop(1, '#7b382e')
  } else {
    base.addColorStop(0, '#8a8378')
    base.addColorStop(0.48, '#b0a493')
    base.addColorStop(1, '#69635d')
  }
  context.fillStyle = base
  context.fillRect(0, 0, canvas.width, canvas.height)

  let seed = mars ? 211 : 419
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }

  for (let patch = 0; patch < (mars ? 680 : 520); patch++) {
    const x = random() * canvas.width
    const y = random() * canvas.height
    const width = 8 + random() * (mars ? 72 : 54)
    const height = 3 + random() * 18
    const shade = mars
      ? random() > 0.5 ? 'rgba(74, 37, 31, ' : 'rgba(221, 143, 92, '
      : random() > 0.5 ? 'rgba(43, 42, 42, ' : 'rgba(226, 216, 198, '
    context.fillStyle = `${shade}${0.04 + random() * 0.12})`
    context.beginPath()
    context.ellipse(x, y, width, height, random() * Math.PI, 0, Math.PI * 2)
    context.fill()
  }

  const craterCount = mars ? 190 : 720
  for (let index = 0; index < craterCount; index++) {
    const x = random() * canvas.width
    const y = random() * canvas.height
    const radius = 2 + Math.pow(random(), 2) * (mars ? 21 : 30)
    const crater = context.createRadialGradient(x - radius * 0.28, y - radius * 0.28, radius * 0.12, x, y, radius)
    crater.addColorStop(0, mars ? 'rgba(235, 159, 110, 0.42)' : 'rgba(207, 199, 186, 0.42)')
    crater.addColorStop(0.72, mars ? 'rgba(127, 60, 44, 0.12)' : 'rgba(72, 69, 66, 0.12)')
    crater.addColorStop(0.88, mars ? 'rgba(54, 29, 26, 0.48)' : 'rgba(42, 41, 40, 0.52)')
    crater.addColorStop(1, mars ? 'rgba(219, 135, 92, 0.22)' : 'rgba(203, 194, 179, 0.25)')
    context.fillStyle = crater
    context.beginPath()
    context.arc(x, y, radius, 0, Math.PI * 2)
    context.fill()
  }

  if (mars) {
    for (const [y, direction] of [[0, 1], [canvas.height, -1]] as const) {
      const cap = context.createLinearGradient(0, y, 0, y + direction * 45)
      cap.addColorStop(0, 'rgba(232, 228, 213, 0.98)')
      cap.addColorStop(0.58, 'rgba(221, 223, 213, 0.9)')
      cap.addColorStop(1, 'rgba(219, 223, 218, 0)')
      context.fillStyle = cap
      context.fillRect(0, y, canvas.width, direction * 45)
    }
    context.globalAlpha = 0.28
    context.fillStyle = '#c5c8c0'
    for (let index = 0; index < 12; index++) {
      const x = random() * canvas.width
      const y = index < 6 ? random() * 27 : canvas.height - random() * 27
      context.beginPath()
      context.ellipse(x, y, 8 + random() * 24, 2 + random() * 6, random(), 0, Math.PI * 2)
      context.fill()
    }
    context.globalAlpha = 1
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.RepeatWrapping
  texture.anisotropy = 4
  return texture
}

function getRockyPlanetTexture(id: string) {
  rockyPlanetTextures[id] ??= createRockyPlanetTexture(id)
  return rockyPlanetTextures[id]
}

function getSaturnRingTexture() {
  if (saturnRingTexture) return saturnRingTexture
  const { canvas, context } = makeCanvas(8, 256)
  const bands = [
    [0, 18, '#7f705c', 0.38], [18, 30, '#c8b78f', 0.62], [30, 43, '#e0cfaa', 0.9],
    [43, 50, '#65584a', 0.22], [50, 76, '#d6c5a0', 0.86], [76, 80, '#554b41', 0.18],
    [80, 107, '#c9b792', 0.78], [107, 111, '#6d5f4e', 0.25], [111, 139, '#dfcfad', 0.88],
    [139, 155, '#9f8c6b', 0.52], [155, 176, '#d7c7a5', 0.78], [176, 192, '#71624f', 0.3],
    [192, 224, '#cbb995', 0.7], [224, 256, '#9a8768', 0.46],
  ] as const
  bands.forEach(([start, end, color, alpha]) => {
    context.fillStyle = color
    context.globalAlpha = alpha
    context.fillRect(0, start, canvas.width, end - start)
  })
  context.globalAlpha = 1
  saturnRingTexture = new THREE.CanvasTexture(canvas)
  saturnRingTexture.colorSpace = THREE.SRGBColorSpace
  return saturnRingTexture
}

function getSunGlowTexture() {
  if (sunGlowTexture) return sunGlowTexture
  const { canvas, context } = makeCanvas(256, 256)
  const glow = context.createRadialGradient(128, 128, 9, 128, 128, 128)
  glow.addColorStop(0, 'rgba(255, 246, 214, 0.72)')
  glow.addColorStop(0.13, 'rgba(255, 190, 96, 0.38)')
  glow.addColorStop(0.38, 'rgba(255, 130, 55, 0.13)')
  glow.addColorStop(1, 'rgba(255, 92, 32, 0)')
  context.fillStyle = glow
  context.fillRect(0, 0, canvas.width, canvas.height)
  sunGlowTexture = new THREE.CanvasTexture(canvas)
  sunGlowTexture.colorSpace = THREE.SRGBColorSpace
  return sunGlowTexture
}

function RockyPlanetMaterial({ id }: { id: string }) {
  const texture = useMemo(() => getRockyPlanetTexture(id), [id])
  return (
    <meshStandardMaterial
      map={texture}
      bumpMap={texture}
      bumpScale={id === 'mars' ? 0.025 : 0.04}
      roughness={0.97}
      metalness={0}
    />
  )
}

function createMoonTexture() {
  const { canvas, context } = makeCanvas(1024, 512)
  const base = context.createLinearGradient(0, 0, 0, canvas.height)
  base.addColorStop(0, '#a4a4a2')
  base.addColorStop(0.5, '#777875')
  base.addColorStop(1, '#555754')
  context.fillStyle = base
  context.fillRect(0, 0, canvas.width, canvas.height)

  let seed = 103
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }

  for (let i = 0; i < 110; i++) {
    const x = random() * canvas.width
    const y = random() * canvas.height
    const rx = 10 + random() * 55
    const ry = rx * (0.32 + random() * 0.16)
    context.fillStyle = `rgba(49, 51, 52, ${0.08 + random() * 0.1})`
    context.beginPath()
    context.ellipse(x, y, rx, ry, random() * 0.3, 0, Math.PI * 2)
    context.fill()
  }

  for (let i = 0; i < 430; i++) {
    const x = random() * canvas.width
    const y = random() * canvas.height
    const radius = 2 + Math.pow(random(), 2.4) * 22
    const crater = context.createRadialGradient(
      x - radius * 0.28,
      y - radius * 0.32,
      radius * 0.08,
      x,
      y,
      radius,
    )
    crater.addColorStop(0, 'rgba(190, 190, 185, 0.5)')
    crater.addColorStop(0.64, 'rgba(135, 137, 134, 0.35)')
    crater.addColorStop(0.82, 'rgba(45, 47, 48, 0.55)')
    crater.addColorStop(1, 'rgba(165, 165, 160, 0.38)')
    context.fillStyle = crater
    context.beginPath()
    context.arc(x, y, radius, 0, Math.PI * 2)
    context.fill()
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.RepeatWrapping
  texture.anisotropy = 4
  return texture
}

let sharedMoonTexture: THREE.CanvasTexture | null = null
function getMoonTexture() {
  sharedMoonTexture ??= createMoonTexture()
  return sharedMoonTexture
}

function MoonMaterial() {
  const texture = useMemo(getMoonTexture, [])
  return (
    <meshStandardMaterial
      map={texture}
      bumpMap={texture}
      bumpScale={0.04}
      roughness={0.98}
      metalness={0}
      emissive="#888888"
      emissiveIntensity={0.25}
    />
  )
}

function EarthMaterial() {
  const textures = useEarthTextures()
  if (!textures) return <meshStandardMaterial color="#176185" roughness={0.92} />
  return (
    <meshStandardMaterial
      map={textures.map}
      emissive="#ffffff"
      emissiveMap={textures.map}
      emissiveIntensity={0.12}
      bumpMap={textures.bump}
      bumpScale={0.035}
      roughness={0.96}
      metalness={0}
    />
  )
}

function EarthCityLights({ radius }: { radius: number }) {
  const mesh = useRef<THREE.Mesh>(null)
  const textures = useEarthTextures()
  useFrame((_, delta) => {
    if (mesh.current) mesh.current.rotation.y += delta * 0.035
  })
  const sunDirection = useMemo(() => {
    const sun = catalogue.find((item) => item.id === 'sun')!
    const earth = catalogue.find((item) => item.id === 'earth')!
    return new THREE.Vector3(
      sun.position.x - earth.position.x,
      sun.position.y - earth.position.y,
      sun.position.z - earth.position.z,
    ).normalize()
  }, [])
  if (!textures) return null
  return (
    <mesh ref={mesh} raycast={() => null}>
      <sphereGeometry args={[radius, 64, 64]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={{
          uNightLights: { value: textures.nightLights },
          uSunDirection: { value: sunDirection },
        }}
        vertexShader="varying vec2 vUv; varying vec3 vWorldNormal; void main() { vUv = uv; vWorldNormal = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }"
        fragmentShader="uniform sampler2D uNightLights; uniform vec3 uSunDirection; varying vec2 vUv; varying vec3 vWorldNormal; void main() { float daylight = dot(normalize(vWorldNormal), normalize(uSunDirection)); float night = 1.0 - smoothstep(-0.12, 0.2, daylight); vec4 lights = texture2D(uNightLights, vUv); float brightness = max(max(lights.r, lights.g), lights.b); gl_FragColor = vec4(lights.rgb * night * 1.4, brightness * night); }"
      />
    </mesh>
  )
}

function EarthCloudLayer({ radius }: { radius: number }) {
  const mesh = useRef<THREE.Mesh>(null)
  const textures = useEarthTextures()
  useFrame((_, delta) => {
    if (mesh.current) mesh.current.rotation.y += delta * 0.045
  })
  if (!textures) return null
  return (
    <mesh ref={mesh} raycast={() => null}>
      <sphereGeometry args={[radius, 64, 64]} />
      <meshStandardMaterial map={textures.clouds} color="#eaf4ff" transparent opacity={0.42} roughness={1} depthWrite={false} />
    </mesh>
  )
}

function AtmosphereGlow({ radius, color, intensity = 1 }: { radius: number; color: string; intensity?: number }) {
  return (
    <mesh raycast={() => null}>
      <sphereGeometry args={[radius, 48, 48]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        side={THREE.BackSide}
        blending={THREE.AdditiveBlending}
        uniforms={{
          uGlowColor: { value: new THREE.Color(color) },
          uIntensity: { value: intensity },
        }}
        vertexShader="varying vec3 vNormalView; varying vec3 vViewPosition; void main() { vec4 viewPosition = modelViewMatrix * vec4(position, 1.0); vViewPosition = -viewPosition.xyz; vNormalView = normalize(normalMatrix * normal); gl_Position = projectionMatrix * viewPosition; }"
        fragmentShader="uniform vec3 uGlowColor; uniform float uIntensity; varying vec3 vNormalView; varying vec3 vViewPosition; void main() { float rim = 1.0 - max(dot(normalize(vNormalView), normalize(vViewPosition)), 0.0); float glow = pow(rim, 2.8) * uIntensity; gl_FragColor = vec4(uGlowColor, glow); }"
      />
    </mesh>
  )
}

function SunCorona({ radius }: { radius: number }) {
  return (
    <sprite raycast={() => null} scale={[radius * 5.2, radius * 5.2, 1]}>
      <spriteMaterial
        map={getSunGlowTexture()}
        transparent
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        toneMapped={false}
      />
    </sprite>
  )
}

function SaturnRings({ radius }: { radius: number }) {
  const texture = useMemo(getSaturnRingTexture, [])
  const rings: Array<[number, number, string, number]> = [
    [1.22, 1.42, '#c9b894', 0.68],
    [1.48, 1.76, '#e3d2ad', 0.9],
    [1.81, 2, '#c5b18a', 0.76],
  ]
  return (
    <group rotation={[Math.PI / 2.35, 0, 0]}>
      {rings.map(([inner, outer, color, opacity]) => (
        <mesh key={inner} raycast={() => null}>
          <ringGeometry args={[radius * inner, radius * outer, 128]} />
          <meshStandardMaterial
            map={texture}
            color={color}
            side={THREE.DoubleSide}
            transparent
            opacity={opacity}
            roughness={0.92}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  )
}
function ISSModel() {
  return (
    <group>
      <mesh>
        <boxGeometry args={[0.24, 0.008, 0.008]} />
        <meshStandardMaterial color="#aebbc8" metalness={0.65} roughness={0.38} />
      </mesh>
      {[-0.055, 0, 0.055].map((x, index) => (
        <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[index === 1 ? 0.014 : 0.011, index === 1 ? 0.014 : 0.011, 0.045, 10]} />
          <meshStandardMaterial color={index === 1 ? '#e5e9ec' : '#c8d1d8'} metalness={0.45} roughness={0.42} />
        </mesh>
      ))}
      {[-1, 1].map((side) => (
        <group key={side} position={[0, 0, side * 0.09]}>
          <mesh>
            <boxGeometry args={[0.12, 0.004, 0.065]} />
            <meshStandardMaterial color="#24558a" emissive="#142c4c" emissiveIntensity={0.25} metalness={0.2} roughness={0.55} />
          </mesh>
          {[-0.04, -0.013, 0.013, 0.04].map((x) => (
            <mesh key={`solar-cell-${x}`} position={[x, 0.0025, 0]}>
              <boxGeometry args={[0.0015, 0.001, 0.063]} />
              <meshBasicMaterial color="#8bbbe5" />
            </mesh>
          ))}
          {[-0.016, 0.016].map((z) => (
            <mesh key={`solar-row-${z}`} position={[0, 0.0025, z]}>
              <boxGeometry args={[0.118, 0.001, 0.0015]} />
              <meshBasicMaterial color="#6e9dc9" />
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[0, 0.026, 0]} rotation={[0, 0, -0.55]}>
        <cylinderGeometry args={[0.0025, 0.0025, 0.055, 6]} />
        <meshStandardMaterial color="#d4d9dd" metalness={0.6} roughness={0.36} />
      </mesh>
    </group>
  )
}

const ISS_ORBIT_ANGULAR_SPEED = 0.08
const cameraCenters: Record<ViewMode, THREE.Vector3> = {
  solar: new THREE.Vector3(12, 1, 0),
  galaxy: new THREE.Vector3(),
  earthSky: new THREE.Vector3(0, 0.5, -6),
}
const cameraOffsets: Record<ViewMode, Record<CameraPreset, THREE.Vector3>> = {
  solar: {
    perspective: new THREE.Vector3(16, 20, 32),
    top: new THREE.Vector3(0, 48, 0.01),
    side: new THREE.Vector3(44, 8, 0),
    front: new THREE.Vector3(0, 10, 44),
  },
  galaxy: {
    perspective: new THREE.Vector3(0, 32, 46),
    top: new THREE.Vector3(0, 62, 0.01),
    side: new THREE.Vector3(58, 9, 0),
    front: new THREE.Vector3(0, 11, 58),
  },
  earthSky: {
    perspective: new THREE.Vector3(0, 1.2, 6),
    top: new THREE.Vector3(0, 22, 0.01),
    side: new THREE.Vector3(20, 0, 0),
    front: new THREE.Vector3(0, 1.2, 6),
  },
}

function CameraRig() {
  const { camera } = useThree()
  const controls = useRef<any>(null)
  const selectedId = useUniverseStore((state) => state.selectedId)
  const cameraRequest = useUniverseStore((state) => state.cameraRequest)
  const focusRequest = useUniverseStore((state) => state.focusRequest)
  const cameraPreset = useUniverseStore((state) => state.cameraPreset)
  const panRequest = useUniverseStore((state) => state.panRequest)
  const mode = useUniverseStore((state) => state.mode)
  const targetRef = useRef(new THREE.Vector3())
  const destinationRef = useRef(new THREE.Vector3())
  const transitionActive = useRef(false)
  const lastCameraRequest = useRef(cameraRequest)
  const lastFocusRequest = useRef(focusRequest)
  const lastSelectedId = useRef<string | null>(null)
  const lastPanRequest = useRef(panRequest)
  const pressedKeys = useRef(new Set<string>())

  useEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = mode === 'earthSky' ? 64 : 48
      camera.updateProjectionMatrix()
    }
  }, [camera, mode])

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
    const center = cameraCenters[mode]

    if (cameraRequest !== lastCameraRequest.current) {
      lastCameraRequest.current = cameraRequest
      targetRef.current.copy(center)
      destinationRef.current.copy(center).add(cameraOffsets[mode][cameraPreset])
      transitionActive.current = true
    }

    if (selectedId !== lastSelectedId.current) {
      lastSelectedId.current = selectedId
      const item = catalogue.find((object) => object.id === selectedId)
      if (item && mode !== 'earthSky') {
        targetRef.current.set(item.position.x, item.position.y, item.position.z)
        const distance = item.type === 'planet' ? 5.5 : item.type === 'moon' ? 3 : 3.5
        destinationRef.current.set(
          targetRef.current.x - distance,
          targetRef.current.y + distance * 0.42,
          targetRef.current.z + distance,
        )
        transitionActive.current = true
      }
    }

    if (focusRequest !== lastFocusRequest.current) {
      lastFocusRequest.current = focusRequest
      const item = catalogue.find((object) => object.id === selectedId)
      if (item && mode !== 'earthSky') {
        targetRef.current.set(item.position.x, item.position.y, item.position.z)
        const distance = Math.max((item.radiusVisual ?? 0.25) * 4.5, 1.55)
        destinationRef.current.set(
          targetRef.current.x - distance,
          targetRef.current.y + distance * 0.36,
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
    if (mode !== 'earthSky' && (moveX || moveY)) pan(moveX * delta * 0.5, moveY * delta * 0.5)

    if (selectedId && mode !== 'earthSky') {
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
      enablePan={mode !== 'earthSky'}
      maxPolarAngle={mode === 'earthSky' ? Math.PI / 2 - 0.02 : Math.PI}
      screenSpacePanning
      rotateSpeed={0.28}
      zoomSpeed={0.75}
    />
  )
}

function NebulaBackdrop() {
  const material = useRef<THREE.ShaderMaterial>(null)
  useFrame((_, delta) => {
    if (material.current) material.current.uniforms.uTime.value += delta
  })

  return (
    <mesh raycast={() => null} frustumCulled={false}>
      <sphereGeometry args={[420, 48, 32]} />
      <shaderMaterial
        ref={material}
        side={THREE.BackSide}
        transparent
        depthWrite={false}
        uniforms={{ uTime: { value: 0 } }}
        vertexShader="varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }"
        fragmentShader="uniform float uTime; varying vec2 vUv; void main() { float wave = 0.5 + 0.25 * sin(vUv.x * 18.0 + sin(vUv.y * 16.0 + uTime * 0.002) * 1.8) + 0.25 * sin(vUv.y * 37.0 - vUv.x * 7.0); float arm = exp(-pow((vUv.y - (0.48 + sin(vUv.x * 10.0) * 0.11)) * 4.2, 2.0)); float wisps = smoothstep(0.28, 0.72, wave) * arm; vec3 nebula = mix(vec3(0.13, 0.2, 0.42), vec3(0.37, 0.17, 0.42), smoothstep(0.48, 0.8, wave)); gl_FragColor = vec4(nebula, wisps * 0.22); }"
      />
    </mesh>
  )
}

function OrbitRing({ radius, color = '#5e769b' }: { radius: number; color?: string }) {
  const points = useMemo(() => {
    const curve = new THREE.EllipseCurve(0, 0, radius, radius, 0, Math.PI * 2)
    return curve.getPoints(128).map((point) => new THREE.Vector3(point.x, 0, point.y))
  }, [radius])
  return <Line points={points} color={color} lineWidth={0.45} transparent opacity={0.42} />
}

function ObjectSphere({ item, language }: { item: UniverseObject; language: Language }) {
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
  const radius = item.type === 'spacecraft'
    ? Math.max(baseRadius, 0.13)
    : realisticScale && item.type === 'planet'
      ? Math.max(baseRadius * 0.28, 0.12)
      : baseRadius
  const color = planetColors[item.id] ?? item.color ?? '#ffffff'
  const highlight = selected || isHovered

  useFrame((state, delta) => {
    if (mesh.current) {
      mesh.current.rotation.y += delta * (item.type === 'star' ? 0.08 : item.id === 'earth' ? 0.035 : 0.18)
      const pulse = selected ? 1.12 + Math.sin(state.clock.elapsedTime * 3) * 0.05 : 1
      mesh.current.scale.lerp(new THREE.Vector3(pulse, pulse, pulse), 0.12)
    }
  })

  return (
    <group position={[item.position.x, item.position.y, item.position.z]}>
      {highlight && (
        <mesh>
          <sphereGeometry args={[radius * (selected ? 1.55 : 1.34), 24, 20]} />
          <meshBasicMaterial
            color={item.type === 'star' ? '#ffd58c' : '#82b6ff'}
            transparent
            opacity={selected ? 0.16 : 0.09}
            side={THREE.BackSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      )}
      {selected && (
        <mesh rotation={[Math.PI / 2, 0, 0]} raycast={() => null}>
          <ringGeometry args={[radius * 1.35, radius * 1.39, 64]} />
          <meshBasicMaterial color="#9bceff" transparent opacity={0.72} side={THREE.DoubleSide} />
        </mesh>
      )}
      <mesh
        ref={mesh}
        castShadow={item.type !== 'star'}
        receiveShadow={item.type !== 'star'}
        onClick={(event) => { event.stopPropagation(); selectObject(item.id) }}
        onPointerEnter={(event) => { event.stopPropagation(); setHovered(true); setHoveredStore(item.id); document.body.style.cursor = 'pointer' }}
        onPointerLeave={() => { setHovered(false); setHoveredStore(null); document.body.style.cursor = 'default' }}
      >
        <sphereGeometry args={[radius, item.id === 'earth' ? 64 : item.type === 'star' ? 24 : 32, item.id === 'earth' ? 64 : item.type === 'star' ? 24 : 32]} />
        {item.type === 'star'
          ? <meshBasicMaterial color={color} />
          : item.id === 'earth'
            ? <EarthMaterial />
            : item.id === 'moon'
              ? <MoonMaterial />
                : item.id === 'mercury' || item.id === 'mars'
                  ? <RockyPlanetMaterial id={item.id} />
              : ['jupiter', 'saturn', 'uranus', 'neptune'].includes(item.id)
                ? <GiantPlanetMaterial id={item.id} selected={selected} />
            : item.type === 'spacecraft'
              ? <meshBasicMaterial transparent opacity={0} depthWrite={false} />
              : <meshStandardMaterial
              color={color}
              roughness={0.72}
              metalness={0.05}
              emissive={color}
              emissiveIntensity={selected ? 0.38 : item.type === 'planet' ? 0.2 : 0}
            />}
      </mesh>
      {item.id === 'earth' && <EarthCloudLayer radius={radius * 1.012} />}
      {item.id === 'earth' && <EarthCityLights radius={radius * 1.007} />}
      {item.id === 'earth' && <AtmosphereGlow radius={radius * 1.1} color="#41a7ff" intensity={1.15} />}
      {item.id === 'uranus' && <AtmosphereGlow radius={radius * 1.1} color="#76e2ef" intensity={0.85} />}
      {item.id === 'neptune' && <AtmosphereGlow radius={radius * 1.11} color="#5795ff" intensity={1.1} />}
      {item.type === 'spacecraft' && <group scale={1.5}><ISSModel /></group>}
      {item.id === 'saturn' && <SaturnRings radius={radius} />}
      {item.id === 'sun' && <SunCorona radius={radius} />}
      {item.type === 'star' && (
        <pointLight
          color={item.color ?? '#ffffff'}
          intensity={item.id === 'sun' ? 12 : 0.12}
          distance={item.id === 'sun' ? 90 : 5}
          castShadow={item.id === 'sun'}
          shadow-mapSize-width={512}
          shadow-mapSize-height={512}
          shadow-bias={-0.00015}
          shadow-autoUpdate={false}
          shadow-camera-near={0.1}
          shadow-camera-far={90}
        />
      )}
      {showLabels && ((!selected && isHovered) || (selected && item.type !== 'spacecraft')) && (
        <Html position={[0, radius + 0.55, 0]} center distanceFactor={18} style={{ pointerEvents: 'none' }}>
          <div className="object-label">{localizeObject(item, language).name}</div>
        </Html>
      )}
    </group>
  )
}

function OrbitalObject({ item, language }: { item: UniverseObject; language: Language }) {
  const orbitalGroup = useRef<THREE.Group>(null)
  const parent = catalogue.find((body) => body.id === item.orbit?.parentBody)
  useFrame((_, delta) => {
    if (parent && item.orbit && orbitalGroup.current) orbitalGroup.current.rotation.y += delta * ISS_ORBIT_ANGULAR_SPEED
  })

  if (!parent || !item.orbit) return <ObjectSphere item={item} language={language} />

  const localItem: UniverseObject = {
    ...item,
    position: {
      x: item.position.x - parent.position.x,
      y: item.position.y - parent.position.y,
      z: item.position.z - parent.position.z,
    },
  }
  const inclination = THREE.MathUtils.degToRad(item.orbit.inclination)

  return (
    <group
      ref={orbitalGroup}
      position={[parent.position.x, parent.position.y, parent.position.z]}
      rotation={[inclination, 0, 0]}
    >
      <ObjectSphere item={localItem} language={language} />
    </group>
  )
}

function SolarSystem({ language }: { language: Language }) {
  const showOrbits = useUniverseStore((state) => state.showOrbits)
  const activeFilters = useUniverseStore((state) => state.activeFilters)
  const solarObjects = catalogue.filter((item) =>
    item.id === 'sun' || ['planet', 'moon', 'spacecraft', 'dwarfPlanet'].includes(item.type),
  )
  const visibleObjects = activeFilters.length
    ? solarObjects.filter((item) => activeFilters.includes(item.type))
    : solarObjects

  return (
    <>
      {showOrbits && catalogue
        .filter((item) => item.type === 'planet' || item.type === 'dwarfPlanet')
        .map((item) => <OrbitRing key={item.id} radius={item.orbit?.semiMajorAxis ?? 0} />)}
      {showOrbits && catalogue.filter((item) => item.type === 'moon' || item.type === 'spacecraft').map((item) => {
        const parent = catalogue.find((body) => body.id === item.orbit?.parentBody)
        if (!parent || !item.orbit) return null
        return (
          <group
            key={item.id}
            position={[parent.position.x, parent.position.y, parent.position.z]}
            rotation={[THREE.MathUtils.degToRad(item.orbit.inclination), 0, 0]}
          >
            <OrbitRing radius={item.orbit.semiMajorAxis} color="#78879c" />
          </group>
        )
      })}
      {visibleObjects.map((item) => item.type === 'spacecraft'
        ? <OrbitalObject key={item.id} item={item} language={language} />
        : <ObjectSphere key={item.id} item={item} language={language} />)}
    </>
  )
}

function Galaxy({ language }: { language: 'en' | 'ru' }) {
  const solarSystemName = language === 'ru' ? 'Солнечная система' : 'Solar System'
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
      <ObjectSphere item={{ ...catalogue.find((item) => item.id === 'sun')!, id: 'solar-location', name: solarSystemName, position: { x: 18, y: 0.2, z: 5 }, radiusVisual: 0.55, type: 'star' }} language={language} />
      <Html position={[18, 1.1, 5]} center distanceFactor={20}>
        <div className="galaxy-label"><span>☀</span> {solarSystemName}</div>
      </Html>
      <mesh>
        <sphereGeometry args={[1.15, 24, 24]} />
        <meshBasicMaterial color="#ffd39a" transparent opacity={0.8} />
      </mesh>
      <pointLight color="#ffd39a" intensity={2} distance={18} />
    </group>
  )
}

export default function UniverseScene({
  language,
  skyRotationPaused,
  skyRotationSpeed,
}: {
  language: Language
  skyRotationPaused: boolean
  skyRotationSpeed: number
}) {
  const mode = useUniverseStore((state) => state.mode)

  return (
    <Canvas
      shadows="soft"
      dpr={[1, 1.5]}
      camera={{ position: mode === 'solar' ? [12, 18, 34] : mode === 'earthSky' ? [0, 1.7, 0] : [0, 24, 38], fov: 48, near: 0.1, far: 700 }}
      onPointerMissed={() => useUniverseStore.getState().selectObject(null)}
      gl={{ antialias: true, alpha: false }}
    >
      <color attach="background" args={['#030612']} />
      <fog attach="fog" args={mode === 'earthSky' ? ['#09111c', 35, 110] : ['#030612', 55, 150]} />
      <ambientLight intensity={0.15} />
      {mode === 'earthSky'
        ? <Stars radius={104} depth={24} count={3000} factor={3.1} saturation={0.3} fade speed={0.05} />
        : <Stars radius={180} depth={90} count={mode === 'galaxy' ? 1300 : 4200} factor={3} saturation={0.45} fade speed={0.35} />}
      {mode !== 'earthSky' && (
        <>
          <NebulaBackdrop />
          <Stars radius={280} depth={120} count={1600} factor={1.7} saturation={0.16} fade speed={0.12} />
        </>
      )}
      {mode === 'solar' && <SolarSystem language={language} />}
      {mode === 'galaxy' && <Galaxy language={language} />}
      {mode === 'earthSky' && (
        <Suspense fallback={null}>
          <EarthSkyScene paused={skyRotationPaused} speed={skyRotationSpeed} language={language} />
        </Suspense>
      )}
      <CameraRig />
    </Canvas>
  )
}
