export type ObjectType = 'star' | 'planet' | 'moon' | 'dwarfPlanet' | 'constellation' | 'exoplanet' | 'spacecraft' | 'asteroid' | 'comet'

export interface UniverseObject {
  id: string
  name: string
  type: ObjectType
  description: string
  mass: string | number | null
  radius: string | number | null
  distanceFromSun: string | number | null
  distanceFromEarth: string | number | null
  orbitalPeriod: string | number | null
  rotationPeriod: string | number | null
  temperature: string | number | null
  discoveredYear: string | number | null
  imageUrl: string | null
  facts: string[]
  sources: string[]
  position: { x: number; y: number; z: number }
  orbit: { parentBody: string; semiMajorAxis: number; eccentricity: number; inclination: number } | null
  color?: string
  radiusVisual?: number
}
