import rawConstellations from './constellations.json'
import moons from './moons.json'
import objects from './objects.json'
import type { UniverseObject } from '../types/object'

export interface ConstellationFeature {
  id: string
  name: string
  officialName: string
  commonName: string
  genitive: string
  rank: number
  segments: number[][][]
}

interface ConstellationCollection {
  features: ConstellationFeature[]
}

export const constellationFeatures = (rawConstellations as ConstellationCollection).features

export function constellationObjectId(abbreviation: string) {
  if (abbreviation === 'Ori') return 'orion'
  if (abbreviation === 'UMa') return 'ursa-major'
  return `constellation-${abbreviation.toLowerCase()}`
}

const legacyConstellations = objects.filter((item) => item.type === 'constellation')

const constellationObjects: UniverseObject[] = constellationFeatures.map((feature) => {
  const legacy = legacyConstellations.find((item) => item.id === constellationObjectId(feature.id))
  const uniqueStars = new Set(feature.segments.flat().map(([ra, dec]) => `${ra},${dec}`)).size
  const facts = [
    ...(legacy?.facts ?? []),
    `Standard abbreviation: ${feature.id}.`,
    `The notebook connects ${uniqueStars} mapped star positions across ${feature.segments.length} line groups.`,
    'Constellation patterns are apparent groupings; their stars can lie at very different distances.',
  ]

  return {
    id: constellationObjectId(feature.id),
    name: feature.name,
    type: 'constellation',
    description: legacy?.description ?? `${feature.name} is one of the 88 constellations in this all-sky guide.`,
    mass: null,
    radius: null,
    distanceFromSun: null,
    distanceFromEarth: null,
    orbitalPeriod: null,
    rotationPeriod: null,
    temperature: null,
    discoveredYear: null,
    imageUrl: null,
    facts,
    sources: ['IAU constellation designation', 'D3-Celestial star-line data (BSD-3-Clause)'],
    position: { x: 0, y: 0, z: 0 },
    orbit: null,
    color: '#81bfff',
    radiusVisual: 0.2,
  }
})

export const constellationCatalog = constellationObjects

export const catalogue = [
  ...objects.filter((item) => item.type !== 'constellation'),
  ...moons,
  ...constellationObjects,
] as UniverseObject[]
