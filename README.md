# Cosmic Atlas

An interactive 3D atlas of the Solar System, the Milky Way, and an all-sky constellation guide set in a city park at night.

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

The Solar System catalogue is stored in `src/data/objects.json` and `src/data/moons.json`. Object records follow the `UniverseObject` interface in `src/types/object.ts`.

The Earth's coastline texture uses simplified Natural Earth 1:50m physical land polygons, including islands and Antarctic land. Natural Earth data is public domain; source data is available from the [Natural Earth Vector repository](https://github.com/nvkelso/natural-earth-vector).

The 88 constellation names and star-line coordinates are stored locally in `src/data/constellations.json`. They are derived from D3-Celestial's `constellations.json` and `constellations.lines.json` data. D3-Celestial is distributed under the 3-Clause BSD license, reproduced in `src/data/CONSTELLATION-DATA-LICENSE.txt`; the upstream source is [its repository](https://github.com/ofrohn/d3-celestial).

## Features

- 3D Solar System with the Sun, eight planets, selected natural moons, and Pluto
- Earth with detailed Natural Earth coastlines, island groups, polar ice, surface relief, moving clouds, and an atmospheric glow
- The International Space Station in an animated, schematic Earth orbit
- A nighttime city-park and street scene with all 88 IAU constellations, unconnected sky stars, connected notebook charts, and a 15-minute sky sweep
- Planetary and moon orbits, object labels, visual/realistic scale toggle, and selection highlight
- Smooth camera transitions to selected objects
- Mouse, keyboard, and touch camera controls
- Object information panels with descriptions and sources
- Search with autocomplete
- Object-type filters
- An illustrative Milky Way view
- Responsive mobile interface

## Potential improvements

- Accurate ephemerides from JPL Horizons
- Planet textures and NASA imagery
- More moons and dwarf planets
- Location- and date-aware sky positioning
- Constellation boundary overlays and named-star callouts
- Clustering for distant objects
