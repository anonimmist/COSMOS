import { Component, lazy, Suspense, useEffect, useMemo, useState } from 'react'
import type { ErrorInfo, ReactNode } from 'react'
import type { ObjectType, UniverseObject } from './types/object'
import { useUniverseStore, type CameraPreset, type ViewMode } from './store/useUniverseStore'
import { objectCatalogue } from './data/objectCatalog'
import { localizeObject, localizedObjectAliases, normalizeSearchText, localizeConstellationName, localizedConstellationAliases, type Language } from './data/localization'
import { uiTranslations } from './data/uiTranslations'

const translations = uiTranslations
const LazyUniverseScene = lazy(() => import('./scene/UniverseScene'))
const LazyConstellationNotebook = lazy(() => import('./components/ConstellationNotebook'))

interface SceneErrorBoundaryProps {
  children: ReactNode
  fallback: ReactNode
}

interface SceneErrorBoundaryState {
  hasError: boolean
}

class SceneErrorBoundary extends Component<SceneErrorBoundaryProps, SceneErrorBoundaryState> {
  state: SceneErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): SceneErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('The universe scene failed to load or render.', error, errorInfo)
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children
  }
}

function SearchBox({ language }: { language: Language }) {
  const text = translations[language]
  const [open, setOpen] = useState(false)
  const [constellationMatches, setConstellationMatches] = useState<UniverseObject[]>([])
  const searchQuery = useUniverseStore((state) => state.searchQuery)
  const setSearchQuery = useUniverseStore((state) => state.setSearchQuery)
  const selectObject = useUniverseStore((state) => state.selectObject)
  const setMode = useUniverseStore((state) => state.setMode)

  const normalizedQuery = normalizeSearchText(searchQuery)
  const objectMatches = useMemo(() => {
    if (!normalizedQuery) return []
    return objectCatalogue.filter((item) => [item.name, ...localizedObjectAliases(item, 'ru')]
      .some((name) => normalizeSearchText(name).includes(normalizedQuery)))
      .slice(0, 7)
  }, [language, normalizedQuery])
  useEffect(() => {
    let active = true
    setConstellationMatches([])
    if (!normalizedQuery || objectMatches.length) return () => { active = false }

    void import('./data/constellationCatalog').then(({ constellationCatalog, constellationFeatures, constellationObjectId }) => {
      if (!active) return
      const featuresById = new Map(constellationFeatures.map((feature) => [constellationObjectId(feature.id), feature]))
      const matches = constellationCatalog.filter((item) => {
        const feature = featuresById.get(item.id)
        if (!feature) return false
        const localizedName = localizeConstellationName(feature.id, feature.name, 'ru')
        const terms = [
          feature.name, feature.officialName, feature.commonName, feature.genitive, feature.id,
          localizedName, ...localizedConstellationAliases(feature.id, 'ru'),
        ]
        return terms.some((term) => normalizeSearchText(term).includes(normalizedQuery))
      }).map((item) => {
        const feature = featuresById.get(item.id)
        return feature ? { ...item, name: localizeConstellationName(feature.id, feature.name, language) } : item
      }).slice(0, 7)
      setConstellationMatches(matches)
    })
    return () => { active = false }
  }, [language, normalizedQuery, objectMatches.length])

  const choose = (item: UniverseObject) => {
    if (item.type === 'constellation' || (item.type === 'star' && item.id !== 'sun')) setMode('earthSky')
    else setMode('solar')
    selectObject(item.id)
    setSearchQuery(localizeObject(item, language).name)
    setOpen(false)
  }
  const matches = objectMatches.length ? objectMatches : constellationMatches

  return (
    <div className="search-wrap">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 3a7.5 7.5 0 1 0 4.74 13.3l4.23 4.24 1.06-1.06-4.23-4.24A7.5 7.5 0 0 0 10.5 3Zm0 2a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11Z"/></svg>
      <input
        value={searchQuery}
        onFocus={() => setOpen(true)}
        onChange={(event) => { setSearchQuery(event.target.value); setOpen(true) }}
        placeholder={text.search}
        aria-label={text.searchObjects}
      />
      {open && searchQuery && (
        <div className="search-results">
          {matches.length ? matches.map((item) => (
            <button key={item.id} onClick={() => choose(item)}>
              <span className={`result-dot ${item.type}`} />
              <span><strong>{localizeObject(item, language).name}</strong><small>{text.types[item.type]}</small></span>
            </button>
          )) : <div className="no-results">{text.noResults}</div>}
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

function ISSPreview() {
  return (
    <div className="object-illustration iss-preview" role="img" aria-label="Illustration of the International Space Station and its solar arrays">
      <svg viewBox="0 0 300 140" aria-hidden="true">
        <defs>
          <linearGradient id="iss-panels" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#3979ad" />
            <stop offset="1" stopColor="#102d56" />
          </linearGradient>
          <linearGradient id="iss-module" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f4f4ed" />
            <stop offset="1" stopColor="#8c9aa8" />
          </linearGradient>
        </defs>
        <g stroke="#90bce0" strokeWidth="1">
          <rect x="20" y="35" width="79" height="70" rx="2" fill="url(#iss-panels)" />
          <rect x="201" y="35" width="79" height="70" rx="2" fill="url(#iss-panels)" />
          {[36, 52, 68, 84].map((x) => <path key={`left-${x}`} d={`M${x} 35v70`} />)}
          {[217, 233, 249, 265].map((x) => <path key={`right-${x}`} d={`M${x} 35v70`} />)}
          {[52, 70, 88].map((y) => <path key={`row-left-${y}`} d={`M20 ${y}h79`} />)}
          {[52, 70, 88].map((y) => <path key={`row-right-${y}`} d={`M201 ${y}h79`} />)}
        </g>
        <path d="M92 70h116" stroke="#c6d0d9" strokeWidth="5" />
        <path d="M105 64h90M105 76h90" stroke="#8b9aa8" strokeWidth="1.5" />
        <rect x="119" y="52" width="59" height="36" rx="16" fill="url(#iss-module)" stroke="#e9eef2" />
        <rect x="138" y="46" width="21" height="48" rx="9" fill="#d7dee4" stroke="#f4f6f7" />
        <rect x="174" y="58" width="26" height="24" rx="8" fill="#b9c5cf" stroke="#edf0f2" />
        <path d="M150 46V30m-7 0h14M148 94v13m-8 0h16" stroke="#d7dfe5" strokeWidth="2" />
        <path d="M124 97h50m-43 4h36" stroke="#c8d3dd" strokeWidth="2" />
        <circle cx="109" cy="70" r="5" fill="#d7e0e6" stroke="#f5f7f8" />
        <circle cx="195" cy="70" r="5" fill="#d7e0e6" stroke="#f5f7f8" />
      </svg>
    </div>
  )
}

function InfoPanel({ language }: { language: Language }) {
  const text = translations[language]
  const selectedId = useUniverseStore((state) => state.selectedId)
  const mode = useUniverseStore((state) => state.mode)
  const selectObject = useUniverseStore((state) => state.selectObject)
  const focusSelectedObject = useUniverseStore((state) => state.focusSelectedObject)
  const item = objectCatalogue.find((object) => object.id === selectedId)
  if (!item || (mode === 'earthSky' && item.type === 'constellation')) return null
  const localizedItem = localizeObject(item, language)

  const rows = [
    [text.details.mass, localizedItem.mass],
    [text.details.radius, localizedItem.radius],
    [text.details.distanceFromSun, localizedItem.distanceFromSun],
    [text.details.distanceFromEarth, localizedItem.distanceFromEarth],
    [text.details.orbitalPeriod, localizedItem.orbitalPeriod],
    [text.details.rotationPeriod, localizedItem.rotationPeriod],
    [text.details.temperature, localizedItem.temperature],
    [text.details.discoveredYear, localizedItem.discoveredYear],
  ].filter(([, value]) => value !== null)

  return (
    <aside className="info-panel">
      <button className="close-panel" onClick={() => selectObject(null)} aria-label={text.close}>×</button>
      <div className="object-kicker">{text.types[item.type]}</div>
      <h2>{localizedItem.name}</h2>
      {mode !== 'earthSky' && (
        <button className="focus-object-button" onClick={focusSelectedObject}>
          <span aria-hidden="true">⌖</span>{text.focusObject}
        </button>
      )}
      {item.imageUrl
        ? <img className="object-image" src={item.imageUrl} alt={localizedItem.name} />
        : item.id === 'earth'
          ? <EarthPreview />
          : item.id === 'moon'
            ? <MoonPreview />
            : item.id === 'iss'
              ? <ISSPreview />
        : <div className="object-illustration" style={{ '--object-color': item.color ?? '#7da7ff' } as React.CSSProperties}>
            <span />
          </div>}
      <p className="object-description">{localizedItem.description}</p>
      <dl className="object-data">
        {rows.map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
        {!rows.length && <div><dt>{text.details.data}</dt><dd>{text.details.unavailable}</dd></div>}
      </dl>
      {localizedItem.facts.length > 0 && (
        <div className="facts">
          <h3>{text.details.facts}</h3>
          {localizedItem.facts.map((fact) => <p key={fact}>• {fact}</p>)}
        </div>
      )}
      <div className="sources">
        <span>{text.details.sources}</span>
        {localizedItem.sources.map((source) => <p key={source}>{source}</p>)}
      </div>
    </aside>
  )
}

export default function App() {
  const [language, setLanguage] = useState<Language>(() => {
    const savedLanguage = window.localStorage.getItem('cosmos-language')
    return savedLanguage === 'ru' ? 'ru' : 'en'
  })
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
  const [skyRotationPaused, setSkyRotationPaused] = useState(false)
  const [skyRotationSpeed, setSkyRotationSpeed] = useState(1)
  const [showTutorial, setShowTutorial] = useState(() => window.localStorage.getItem('cosmos-tutorial-complete') !== 'true')
  const isEarthSky = mode === 'earthSky'
  const text = translations[language]

  const dismissTutorial = () => {
    window.localStorage.setItem('cosmos-tutorial-complete', 'true')
    setShowTutorial(false)
  }

  useEffect(() => {
    window.localStorage.setItem('cosmos-language', language)
    document.documentElement.lang = language
  }, [language])

  const filters: ObjectType[] = ['planet', 'moon', 'spacecraft', 'star', 'constellation', 'dwarfPlanet']
  const cameraPresets: { id: CameraPreset; label: string }[] = [
    { id: 'perspective', label: text.cameraPresets.perspective },
    { id: 'top', label: text.cameraPresets.top },
    { id: 'side', label: text.cameraPresets.side },
    { id: 'front', label: text.cameraPresets.front },
  ]

  return (
    <main className="app-shell">
      <SceneErrorBoundary
        fallback={
          <div className="scene-error" role="alert">
            <section className="scene-error-card">
              <h2>{text.sceneErrorTitle}</h2>
              <p>{text.sceneErrorMessage}</p>
              <button onClick={() => window.location.reload()}>{text.sceneReload}</button>
            </section>
          </div>
        }
      >
        <Suspense
          fallback={
            <div className="scene-loading" role="status" aria-live="polite">
              <span className="scene-loading-spinner" aria-hidden="true" />
              <span>{text.sceneLoading}</span>
            </div>
          }
        >
          <LazyUniverseScene
            language={language}
            skyRotationPaused={skyRotationPaused}
            skyRotationSpeed={skyRotationSpeed}
          />
        </Suspense>
      </SceneErrorBoundary>
      <header className="topbar">
        <div className="brand"><span className="brand-mark">◉</span><div><strong>Cosmic</strong><small>ATLAS</small></div></div>
        <SearchBox language={language} />
        <div className="topbar-actions">
          {!isEarthSky && (
            <button className="filter-button" onClick={() => setFiltersOpen((value) => !value)} aria-label={text.filters}>
              <svg viewBox="0 0 24 24"><path d="M3 5h18v2H3V5Zm3 6h12v2H6v-2Zm4 6h4v2h-4v-2Z"/></svg>
              <span>{text.filters}</span>
              {activeFilters.length > 0 && <b>{activeFilters.length}</b>}
            </button>
          )}
          <div className="language-switch" role="group" aria-label={text.language}>
            {(['ru', 'en'] as const).map((option) => (
              <button
                key={option}
                className={language === option ? 'active' : ''}
                onClick={() => setLanguage(option)}
                aria-pressed={language === option}
                lang={option}
              >
                {option.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </header>

      <nav className="mode-nav" aria-label={text.viewingModes}>
        {(Object.keys(text.modes) as ViewMode[]).map((modeKey) => (
          <button key={modeKey} className={mode === modeKey ? 'active' : ''} onClick={() => setMode(modeKey)}>
            {text.modes[modeKey]}
          </button>
        ))}
      </nav>

      {filtersOpen && !isEarthSky && (
        <div className="filter-panel">
          <div className="filter-heading"><strong>{text.show}</strong><button onClick={() => setFiltersOpen(false)} aria-label={text.closeFilters}>×</button></div>
          {filters.map((type) => (
            <button key={type} className={activeFilters.includes(type) ? 'active' : ''} onClick={() => toggleFilter(type)}>
              <span className={`filter-dot ${type}`} />{text.types[type]}
            </button>
          ))}
        </div>
      )}

      {!isEarthSky && <div className="control-stack">
        <button className="icon-button" onClick={resetCamera} title={text.resetCamera} aria-label={text.resetCamera}>
          <svg viewBox="0 0 24 24"><path d="M12 5V2L8 6l4 4V7a5 5 0 1 1-4.58 7H5.33A7 7 0 1 0 12 5Z"/></svg>
        </button>
        <button className={`toggle-button ${showOrbits ? 'active' : ''}`} onClick={() => setShowOrbits(!showOrbits)} title={text.toggleOrbits} aria-label={text.toggleOrbits}>
          <svg viewBox="0 0 24 24"><ellipse cx="12" cy="12" rx="9" ry="5" fill="none" stroke="currentColor" strokeWidth="1.5"/><circle cx="12" cy="12" r="2"/></svg>
        </button>
        <button className={`toggle-button ${showLabels ? 'active' : ''}`} onClick={() => setShowLabels(!showLabels)} title={text.toggleLabels} aria-label={text.toggleLabels}>
          <svg viewBox="0 0 24 24"><path d="M4 5h16v10H8l-4 4V5Zm3 4h10v2H7V9Zm0 4h7v2H7v-2Z"/></svg>
        </button>
      </div>}

      {!isEarthSky && <div className="move-pad" aria-label={text.cameraMovement}>
        <span>{text.moveCamera}</span>
        <div>
          <button onClick={() => panCamera(0, 1)} aria-label={text.moveUp}>↑</button>
          <button onClick={() => panCamera(-1, 0)} aria-label={text.moveLeft}>←</button>
          <button onClick={() => panCamera(1, 0)} aria-label={text.moveRight}>→</button>
          <button onClick={() => panCamera(0, -1)} aria-label={text.moveDown}>↓</button>
        </div>
      </div>}

      {!isEarthSky && <div className="camera-views" aria-label={text.cameraViews}>
        {cameraPresets.map((preset) => (
          <button
            key={preset.id}
            className={cameraPreset === preset.id ? 'active' : ''}
            onClick={() => setCameraPreset(preset.id)}
          >
            {preset.label}
          </button>
        ))}
      </div>}

      {!isEarthSky && <button className="scale-toggle" onClick={() => setRealisticScale(!realisticScale)}>
        <span className={!realisticScale ? 'active' : ''}>{text.visualScale}</span>
        <i><b className={realisticScale ? 'right' : ''}/></i>
        <span className={realisticScale ? 'active' : ''}>{text.realistic}</span>
      </button>}

      <InfoPanel language={language} />
      {isEarthSky && (
        <Suspense fallback={null}>
          <LazyConstellationNotebook
            language={language}
            text={text}
            skyPaused={skyRotationPaused}
            skySpeed={skyRotationSpeed}
            onSkyPausedChange={setSkyRotationPaused}
            onSkySpeedChange={setSkyRotationSpeed}
          />
        </Suspense>
      )}
      {showTutorial && (
        <div className="tutorial-backdrop">
          <section className="tutorial-card" role="dialog" aria-modal="true" aria-labelledby="tutorial-title">
            <button className="tutorial-close" onClick={dismissTutorial} aria-label={text.tutorialClose}>×</button>
            <div className="object-kicker">{text.tutorialTitle}</div>
            <h2 id="tutorial-title">{text.tutorialIntro}</h2>
            <div className="tutorial-steps">
              <article><span>01</span><div><h3>{text.tutorialSearchTitle}</h3><p>{text.tutorialSearch}</p></div></article>
              <article><span>02</span><div><h3>{text.tutorialSelectTitle}</h3><p>{text.tutorialSelect}</p></div></article>
              <article><span>03</span><div><h3>{text.tutorialCameraTitle}</h3><p>{text.tutorialCamera}</p></div></article>
            </div>
            <button className="tutorial-dismiss" onClick={dismissTutorial}>{text.tutorialDismiss}</button>
          </section>
        </div>
      )}
    </main>
  )
}
