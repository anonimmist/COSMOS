# Cosmic Atlas

An interactive 3D atlas of the Solar System, stars, constellations, exoplanets, and an illustrative view of the Milky Way.

## Project structure

- `src/scene` — Three.js / React Three Fiber scene and celestial objects
- `src/components` — React UI components
- `src/data` — local object catalogues
- `src/store` — Zustand application state
- `src/types` — shared TypeScript types
- `src/App.tsx` — viewing modes, search, filters, and object details
- `src/styles.css` — responsive interface styles

## Dependencies

- React and React DOM
- Vite and TypeScript
- Three.js
- `@react-three/fiber`
- `@react-three/drei`
- Zustand

## Install and run

```bash
npm install
npm run dev
```

Build and preview:

```bash
npm run build
npm run preview
```

## Updating the data

Temporary catalogue data lives in `src/data/objects.json` and `src/data/moons.json`. Records follow the `UniverseObject` interface in `src/types/object.ts`.

To use the NASA Exoplanet Archive, add an adapter such as `src/api/exoplanets.ts` that fetches the required fields and maps each result to `UniverseObject`. Replace the direct JSON imports with the adapter or load the data lazily.

Keep API conversion in one place. For example:

```ts
const item: UniverseObject = {
  id: raw.pl_name,
  name: raw.pl_name,
  type: 'exoplanet',
  description: 'Description from a verified source',
  mass: raw.pl_bmasse ?? null,
  radius: raw.pl_rade ?? null,
  distanceFromSun: null,
  distanceFromEarth: raw.sy_dist ?? null,
  orbitalPeriod: raw.pl_orbper ?? null,
  rotationPeriod: null,
  temperature: raw.pl_eqt ?? null,
  discoveredYear: raw.disc_year ?? null,
  imageUrl: null,
  facts: [],
  sources: ['NASA Exoplanet Archive'],
  position: { x: 0, y: 0, z: 0 },
  orbit: null,
}
```

## Features

- 3D Solar System with the Sun, eight planets, selected natural moons, and Pluto
- Earth with procedural continents, surface relief, moving cloud cover, and an atmospheric glow
- The International Space Station in an animated, schematic Earth orbit
- Planetary and moon orbits, object labels, visual/realistic scale toggle, and selection highlight
- Smooth camera transitions to selected objects
- Mouse, keyboard, and touch camera controls
- Object information panels with descriptions and sources
- Search with autocomplete
- Object-type filters
- Star and constellation, exoplanet, and illustrative Milky Way views
- Responsive mobile interface

## Potential improvements

- Accurate ephemerides from JPL Horizons
- Planet textures and NASA imagery
- More moons and dwarf planets
- Constellation boundaries and larger star catalogues
- NASA Exoplanet Archive API integration and caching
- Clustering for distant objects
