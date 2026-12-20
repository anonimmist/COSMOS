import moons from './moons.json'
import objects from './objects.json'
import type { UniverseObject } from '../types/object'

export const objectCatalogue = [...objects, ...moons] as UniverseObject[]
