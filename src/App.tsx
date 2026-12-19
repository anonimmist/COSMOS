import { useMemo, useState } from 'react'
import UniverseScene from './scene/UniverseScene'
import objects from './data/objects.json'
import moons from './data/moons.json'
import type { ObjectType, UniverseObject } from './types/object'
import { useUniverseStore, type CameraPreset, type ViewMode } from './store/useUniverseStore'

const catalogue = [...objects, ...moons] as UniverseObject[]

const typeNames: Record<ObjectType, string> = {
  star: 'Star',
  planet: 'Planet',
  moon: 'Moon',
  dwarfPlanet: 'Dwarf planet',
  constellation: 'Constellation',
  exoplanet: 'Exoplanet',
  spacecraft: 'Spacecraft',
  asteroid: 'Asteroid',
  comet: 'Comet',
}

const modeNames: Record<ViewMode, string> = {
  solar: 'Solar System',
  galaxy: 'Milky Way',
  stars: 'Stars & constellations',
  exoplanets: 'Exoplanets',
}

function SearchBox() {
  const [open, setOpen] = useState(false)
  const searchQuery = useUniverseStore((state) => state.searchQuery)
  const setSearchQuery = useUniverseStore((state) => state.setSearchQuery)
  const selectObject = useUniverseStore((state) => state.selectObject)
  const setMode = useUniverseStore((state) => state.setMode)

  const matches = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return []
    return catalogue.filter((item) => item.name.toLowerCase().includes(query)).slice(0, 7)
  }, [searchQuery])

  const choose = (item: UniverseObject) => {
    if (item.type === 'exoplanet') setMode('exoplanets')
    else if (item.type === 'constellation' || item.type === 'star') setMode('stars')
    else setMode('solar')
    selectObject(item.id)
    setSearchQuery(item.name)
    setOpen(false)
  }

  return (
    <div className="search-wrap">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 3a7.5 7.5 0 1 0 4.74 13.3l4.23 4.24 1.06-1.06-4.23-4.24A7.5 7.5 0 0 0 10.5 3Zm0 2a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11Z"/></svg>
      <input
        value={searchQuery}
        onFocus={() => setOpen(true)}
        onChange={(event) => { setSearchQuery(event.target.value); setOpen(true) }}
        placeholder="Search the cosmos"
        aria-label="Search objects"
      />
      {open && searchQuery && (
        <div className="search-results">
          {matches.length ? matches.map((item) => (
            <button key={item.id} onClick={() => choose(item)}>
              <span className={`result-dot ${item.type}`} />
              <span><strong>{item.name}</strong><small>{typeNames[item.type]}</small></span>
            </button>
          )) : <div className="no-results">No results found</div>}
        </div>
      )}
    </div>
  )
}

function EarthPreview() {
  return (
    <div className="object-illustration earth-preview" role="img" aria-label="Illustration of Earth with continents, clouds, and atmosphere">
      <svg viewBox="0 15 200 120" aria-hidden="true">
        <defs>
          <radialGradient id="earth-ocean" cx="32%" cy="28%" r="76%">
            <stop offset="0" stopColor="#318bd0" />
            <stop offset="0.62" stopColor="#12558f" />
            <stop offset="1" stopColor="#071d3b" />
          </radialGradient>
          <linearGradient id="earth-land" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#94a767" />
            <stop offset="0.55" stopColor="#587b4e" />
            <stop offset="1" stopColor="#c0a66d" />
          </linearGradient>
          <linearGradient id="earth-shadow" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0.5" stopColor="#071b33" stopOpacity="0" />
            <stop offset="1" stopColor="#020711" stopOpacity="0.74" />
          </linearGradient>
          <clipPath id="earth-clip"><circle cx="100" cy="75" r="52" /></clipPath>
        </defs>
        <circle cx="100" cy="75" r="57" fill="#2879c6" opacity="0.16" />
        <circle cx="100" cy="75" r="53.5" fill="url(#earth-ocean)" stroke="#87c4ff" strokeOpacity="0.68" />
        <g clipPath="url(#earth-clip)">
          <path d="M56 48 65 34 78 31 84 39 96 39 102 48 96 56 85 57 81 67 72 69 67 61 58 60Z" fill="url(#earth-land)" />
          <path d="m83 69 11 3 8 11-2 12-6 10-4 14-7-7-3-15-5-9 3-11Z" fill="url(#earth-land)" />
          <path d="m101 43 12-7 13 3 10-4 13 9 10 1 4 9-11 5-7 10-10 1-4 10-8-2-5-12-9-3-3-10-10-2Z" fill="url(#earth-land)" />
          <path d="m123 76 9 1 7 9-4 13-7 10-4 15-7-4 1-14-5-8 3-12Z" fill="url(#earth-land)" />
          <path d="m145 107 9-3 8 5-2 8-10 3-7-5Z" fill="url(#earth-land)" />
          <path d="M48 53 Q75 43 98 52 T146 49 M54 88 Q80 78 103 85 T153 79 M60 107 Q91 96 117 103 T157 99" fill="none" stroke="#edf7ff" strokeOpacity="0.28" strokeWidth="3" />
          <circle cx="100" cy="75" r="53" fill="url(#earth-shadow)" />
        </g>
      </svg>
    </div>
  )
}

function MoonPreview() {
  return (
    <div className="object-illustration moon-preview" role="img" aria-label="Illustration of the Moon's cratered surface">
      <svg viewBox="0 15 200 120" aria-hidden="true">
        <defs>
          <radialGradient id="moon-surface" cx="32%" cy="25%" r="78%">
            <stop offset="0" stopColor="#e0dfd7" />
            <stop offset="0.55" stopColor="#a5a49d" />
            <stop offset="1" stopColor="#55585d" />
          </radialGradient>
          <radialGradient id="moon-crater">
            <stop offset="0.58" stopColor="#777a7b" stopOpacity="0.35" />
            <stop offset="0.78" stopColor="#45484b" stopOpacity="0.74" />
            <stop offset="0.9" stopColor="#eeeeea" stopOpacity="0.7" />
            <stop offset="1" stopColor="#73767a" stopOpacity="0.2" />
          </radialGradient>
          <clipPath id="moon-clip"><circle cx="100" cy="75" r="52" /></clipPath>
        </defs>
        <circle cx="100" cy="75" r="53" fill="url(#moon-surface)" />
        <g clipPath="url(#moon-clip)" fill="url(#moon-crater)">
          <circle cx="75" cy="55" r="12" />
          <circle cx="112" cy="47" r="8" />
          <circle cx="132" cy="70" r="15" />
          <circle cx="91" cy="82" r="18" />
          <circle cx="62" cy="100" r="10" />
          <circle cx="117" cy="108" r="12" />
          <circle cx="150" cy="111" r="7" />
          <circle cx="105" cy="67" r="4" />
        </g>
        <circle cx="100" cy="75" r="53" fill="none" stroke="#f3f2ea" strokeOpacity="0.24" />
      </svg>
    </div>
  )
}

function InfoPanel() {
  const selectedId = useUniverseStore((state) => state.selectedId)
  const selectObject = useUniverseStore((state) => state.selectObject)
  const item = catalogue.find((object) => object.id === selectedId)
  if (!item) return null

  const rows = [
    ['Mass', item.mass],
    ['Radius / diameter', item.radius],
    ['Distance from Sun', item.distanceFromSun],
    ['Distance from Earth', item.distanceFromEarth],
    ['Orbital period', item.orbitalPeriod],
    ['Rotation period', item.rotationPeriod],
    ['Temperature', item.temperature],
    ['Discovery year', item.discoveredYear],
  ].filter(([, value]) => value !== null)

  return (
    <aside className="info-panel">
      <button className="close-panel" onClick={() => selectObject(null)} aria-label="Close">×</button>
      <div className="object-kicker">{typeNames[item.type]}</div>
      <h2>{item.name}</h2>
      {item.imageUrl
        ? <img className="object-image" src={item.imageUrl} alt={item.name} />
        : item.id === 'earth'
          ? <EarthPreview />
          : item.id === 'moon'
            ? <MoonPreview />
        : <div className="object-illustration" style={{ '--object-color': item.color ?? '#7da7ff' } as React.CSSProperties}>
            <span />
          </div>}
      <p className="object-description">{item.description}</p>
      <dl className="object-data">
        {rows.map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
        {!rows.length && <div><dt>Data</dt><dd>No precise data available</dd></div>}
      </dl>
      {item.facts.length > 0 && (
        <div className="facts">
          <h3>Interesting facts</h3>
          {item.facts.map((fact) => <p key={fact}>• {fact}</p>)}
        </div>
      )}
      <div className="sources">
        <span>Sources</span>
        {item.sources.map((source) => <p key={source}>{source}</p>)}
      </div>
    </aside>
  )
}

export default function App() {
  const mode = useUniverseStore((state) => state.mode)
  const setMode = useUniverseStore((state) => state.setMode)
  const showOrbits = useUniverseStore((state) => state.showOrbits)
  const setShowOrbits = useUniverseStore((state) => state.setShowOrbits)
  const showLabels = useUniverseStore((state) => state.showLabels)
  const setShowLabels = useUniverseStore((state) => state.setShowLabels)
  const realisticScale = useUniverseStore((state) => state.realisticScale)
  const setRealisticScale = useUniverseStore((state) => state.setRealisticScale)
  const activeFilters = useUniverseStore((state) => state.activeFilters)
  const toggleFilter = useUniverseStore((state) => state.toggleFilter)
  const resetCamera = useUniverseStore((state) => state.resetCamera)
  const cameraPreset = useUniverseStore((state) => state.cameraPreset)
  const setCameraPreset = useUniverseStore((state) => state.setCameraPreset)
  const panCamera = useUniverseStore((state) => state.panCamera)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const filters: ObjectType[] = ['planet', 'moon', 'spacecraft', 'star', 'constellation', 'exoplanet', 'dwarfPlanet']
  const cameraPresets: { id: CameraPreset; label: string }[] = [
    { id: 'perspective', label: '3D View' },
    { id: 'top', label: 'Top' },
    { id: 'side', label: 'Side' },
  ]

  return (
    <main className="app-shell">
      <UniverseScene />
      <header className="topbar">
        <div className="brand"><span className="brand-mark">◉</span><div><strong>Cosmic</strong><small>ATLAS</small></div></div>
        <SearchBox />
        <button className="filter-button" onClick={() => setFiltersOpen((value) => !value)} aria-label="Filters">
          <svg viewBox="0 0 24 24"><path d="M3 5h18v2H3V5Zm3 6h12v2H6v-2Zm4 6h4v2h-4v-2Z"/></svg>
          <span>Filters</span>
          {activeFilters.length > 0 && <b>{activeFilters.length}</b>}
        </button>
      </header>

      <nav className="mode-nav" aria-label="Viewing modes">
        {(Object.keys(modeNames) as ViewMode[]).map((modeKey) => (
          <button key={modeKey} className={mode === modeKey ? 'active' : ''} onClick={() => setMode(modeKey)}>
            {modeNames[modeKey]}
          </button>
        ))}
      </nav>

      {filtersOpen && (
        <div className="filter-panel">
          <div className="filter-heading"><strong>Show</strong><button onClick={() => setFiltersOpen(false)} aria-label="Close filters">×</button></div>
          {filters.map((type) => (
            <button key={type} className={activeFilters.includes(type) ? 'active' : ''} onClick={() => toggleFilter(type)}>
              <span className={`filter-dot ${type}`} />{typeNames[type]}
            </button>
          ))}
        </div>
      )}

      <div className="control-stack">
        <button className="icon-button" onClick={resetCamera} title="Reset camera" aria-label="Reset camera">
          <svg viewBox="0 0 24 24"><path d="M12 5V2L8 6l4 4V7a5 5 0 1 1-4.58 7H5.33A7 7 0 1 0 12 5Z"/></svg>
        </button>
        <button className={`toggle-button ${showOrbits ? 'active' : ''}`} onClick={() => setShowOrbits(!showOrbits)} title="Toggle orbits" aria-label="Toggle orbits">
          <svg viewBox="0 0 24 24"><ellipse cx="12" cy="12" rx="9" ry="5" fill="none" stroke="currentColor" strokeWidth="1.5"/><circle cx="12" cy="12" r="2"/></svg>
        </button>
        <button className={`toggle-button ${showLabels ? 'active' : ''}`} onClick={() => setShowLabels(!showLabels)} title="Toggle labels" aria-label="Toggle labels">
          <svg viewBox="0 0 24 24"><path d="M4 5h16v10H8l-4 4V5Zm3 4h10v2H7V9Zm0 4h7v2H7v-2Z"/></svg>
        </button>
      </div>

      <div className="move-pad" aria-label="Camera movement">
        <span>MOVE CAMERA</span>
        <div>
          <button onClick={() => panCamera(0, 1)} aria-label="Move up">↑</button>
          <button onClick={() => panCamera(-1, 0)} aria-label="Move left">←</button>
          <button onClick={() => panCamera(1, 0)} aria-label="Move right">→</button>
          <button onClick={() => panCamera(0, -1)} aria-label="Move down">↓</button>
        </div>
      </div>

      <div className="camera-views" aria-label="Camera views">
        {cameraPresets.map((preset) => (
          <button
            key={preset.id}
            className={cameraPreset === preset.id ? 'active' : ''}
            onClick={() => setCameraPreset(preset.id)}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <button className="scale-toggle" onClick={() => setRealisticScale(!realisticScale)}>
        <span className={!realisticScale ? 'active' : ''}>Visual scale</span>
        <i><b className={realisticScale ? 'right' : ''}/></i>
        <span className={realisticScale ? 'active' : ''}>Realistic</span>
      </button>

      <div className="hint">
        <span>Rotate <b>drag</b></span>
        <i />
        <span>Pan <b>WASD / ←↑↓→</b></span>
        <i />
        <span>Touch <b>1 finger: rotate · 2: zoom / pan</b></span>
      </div>

      <InfoPanel />
    </main>
  )
}
