import { useEffect, useMemo, useState } from 'react'
import UniverseScene from './scene/UniverseScene'
import type { ObjectType, UniverseObject } from './types/object'
import { useUniverseStore, type CameraPreset, type ViewMode } from './store/useUniverseStore'
import { catalogue, constellationCatalog, constellationFeatures, constellationObjectId, type ConstellationFeature } from './data/constellationCatalog'

type Language = 'en' | 'ru'

const translations = {
  en: {
    types: {
      star: 'Star', planet: 'Planet', moon: 'Moon', dwarfPlanet: 'Dwarf planet',
      constellation: 'Constellation', spacecraft: 'Spacecraft', asteroid: 'Asteroid', comet: 'Comet',
    } satisfies Record<ObjectType, string>,
    modes: { solar: 'Solar System', galaxy: 'Milky Way', earthSky: 'View from Earth' } satisfies Record<ViewMode, string>,
    search: 'Search the cosmos',
    searchObjects: 'Search objects',
    noResults: 'No results found',
    details: {
      mass: 'Mass', radius: 'Radius / diameter', distanceFromSun: 'Distance from Sun',
      distanceFromEarth: 'Distance from Earth', orbitalPeriod: 'Orbital period',
      rotationPeriod: 'Rotation period', temperature: 'Temperature', discoveredYear: 'Discovery year',
      data: 'Data', unavailable: 'No precise data available', facts: 'Interesting facts', sources: 'Sources',
    },
    close: 'Close',
    filters: 'Filters',
    show: 'Show',
    closeFilters: 'Close filters',
    viewingModes: 'Viewing modes',
    resetCamera: 'Reset camera',
    toggleOrbits: 'Toggle orbits',
    toggleLabels: 'Toggle labels',
    cameraMovement: 'Camera movement',
    moveCamera: 'MOVE CAMERA',
    moveUp: 'Move up',
    moveLeft: 'Move left',
    moveRight: 'Move right',
    moveDown: 'Move down',
    cameraViews: 'Camera views',
    cameraPresets: { perspective: '3D View', top: 'Top', side: 'Side' } satisfies Record<CameraPreset, string>,
    visualScale: 'Visual scale',
    realistic: 'Realistic',
    rotate: 'Rotate',
    drag: 'drag',
    pan: 'Pan',
    panKeys: 'WASD / ←↑↓→',
    touch: 'Touch',
    touchControls: '1 finger: rotate · 2: zoom / pan',
    cityPark: 'City park · Night sky',
    constellationGuide: 'Constellation field guide',
    openGuide: 'Open constellation guide',
    collapseGuide: 'Collapse constellation guide',
    open: 'Open',
    hide: 'Hide',
    skyNote: 'The sky shows unconnected stars for you to find. The notebook connects constellation patterns; a full sky sweep takes 15 minutes.',
    findConstellation: 'Find a constellation',
    allConstellations: 'All 88 constellations',
    noConstellations: 'No constellations found',
    starPattern: 'star pattern',
    starLineGroups: 'Star-line groups',
    mappedStarPositions: 'Mapped star positions',
    dataSources: 'Data sources',
    skyAccuracy: 'The star patterns use catalogue coordinates, but this panorama is not adjusted for a specific city, date, or local sky conditions.',
    language: 'Language',
  },
  ru: {
    types: {
      star: 'Звезда', planet: 'Планета', moon: 'Спутник', dwarfPlanet: 'Карликовая планета',
      constellation: 'Созвездие', spacecraft: 'Космический аппарат', asteroid: 'Астероид', comet: 'Комета',
    } satisfies Record<ObjectType, string>,
    modes: { solar: 'Солнечная система', galaxy: 'Млечный Путь', earthSky: 'Вид с Земли' } satisfies Record<ViewMode, string>,
    search: 'Поиск по космосу',
    searchObjects: 'Поиск объектов',
    noResults: 'Ничего не найдено',
    details: {
      mass: 'Масса', radius: 'Радиус / диаметр', distanceFromSun: 'Расстояние от Солнца',
      distanceFromEarth: 'Расстояние от Земли', orbitalPeriod: 'Орбитальный период',
      rotationPeriod: 'Период вращения', temperature: 'Температура', discoveredYear: 'Год открытия',
      data: 'Данные', unavailable: 'Точные данные недоступны', facts: 'Интересные факты', sources: 'Источники',
    },
    close: 'Закрыть',
    filters: 'Фильтры',
    show: 'Показывать',
    closeFilters: 'Закрыть фильтры',
    viewingModes: 'Режимы просмотра',
    resetCamera: 'Сбросить камеру',
    toggleOrbits: 'Переключить орбиты',
    toggleLabels: 'Переключить подписи',
    cameraMovement: 'Управление камерой',
    moveCamera: 'ДВИЖЕНИЕ КАМЕРЫ',
    moveUp: 'Вверх',
    moveLeft: 'Влево',
    moveRight: 'Вправо',
    moveDown: 'Вниз',
    cameraViews: 'Ракурсы камеры',
    cameraPresets: { perspective: '3D-вид', top: 'Сверху', side: 'Сбоку' } satisfies Record<CameraPreset, string>,
    visualScale: 'Наглядный масштаб',
    realistic: 'Реальный',
    rotate: 'Вращение',
    drag: 'перетаскивание',
    pan: 'Перемещение',
    panKeys: 'WASD / ←↑↓→',
    touch: 'Сенсорное управление',
    touchControls: '1 палец: вращение · 2: зум / панорама',
    cityPark: 'Городской парк · Ночное небо',
    constellationGuide: 'Атлас созвездий',
    openGuide: 'Открыть атлас созвездий',
    collapseGuide: 'Свернуть атлас созвездий',
    open: 'Открыть',
    hide: 'Скрыть',
    skyNote: 'На небе звёзды показаны без соединений — найдите созвездия сами. В блокноте показаны их схемы; полный обзор неба занимает 15 минут.',
    findConstellation: 'Найти созвездие',
    allConstellations: 'Все 88 созвездий',
    noConstellations: 'Созвездия не найдены',
    starPattern: 'схема звёзд',
    starLineGroups: 'Группы линий звёзд',
    mappedStarPositions: 'Положения звёзд на схеме',
    dataSources: 'Источники данных',
    skyAccuracy: 'Схемы звёзд основаны на каталожных координатах. Панорама не привязана к конкретному городу, дате или местным условиям наблюдения.',
    language: 'Язык',
  },
}

function SearchBox({ language }: { language: Language }) {
  const text = translations[language]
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
    if (item.type === 'constellation' || (item.type === 'star' && item.id !== 'sun')) setMode('earthSky')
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
        placeholder={text.search}
        aria-label={text.searchObjects}
      />
      {open && searchQuery && (
        <div className="search-results">
          {matches.length ? matches.map((item) => (
            <button key={item.id} onClick={() => choose(item)}>
              <span className={`result-dot ${item.type}`} />
              <span><strong>{item.name}</strong><small>{text.types[item.type]}</small></span>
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
  const item = catalogue.find((object) => object.id === selectedId)
  if (!item || (mode === 'earthSky' && item.type === 'constellation')) return null

  const rows = [
    [text.details.mass, item.mass],
    [text.details.radius, item.radius],
    [text.details.distanceFromSun, item.distanceFromSun],
    [text.details.distanceFromEarth, item.distanceFromEarth],
    [text.details.orbitalPeriod, item.orbitalPeriod],
    [text.details.rotationPeriod, item.rotationPeriod],
    [text.details.temperature, item.temperature],
    [text.details.discoveredYear, item.discoveredYear],
  ].filter(([, value]) => value !== null)

  return (
    <aside className="info-panel">
      <button className="close-panel" onClick={() => selectObject(null)} aria-label={text.close}>×</button>
      <div className="object-kicker">{text.types[item.type]}</div>
      <h2>{item.name}</h2>
      {item.imageUrl
        ? <img className="object-image" src={item.imageUrl} alt={item.name} />
        : item.id === 'earth'
          ? <EarthPreview />
          : item.id === 'moon'
            ? <MoonPreview />
            : item.id === 'iss'
              ? <ISSPreview />
        : <div className="object-illustration" style={{ '--object-color': item.color ?? '#7da7ff' } as React.CSSProperties}>
            <span />
          </div>}
      <p className="object-description">{item.description}</p>
      <dl className="object-data">
        {rows.map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
        {!rows.length && <div><dt>{text.details.data}</dt><dd>{text.details.unavailable}</dd></div>}
      </dl>
      {item.facts.length > 0 && (
        <div className="facts">
          <h3>{text.details.facts}</h3>
          {item.facts.map((fact) => <p key={fact}>• {fact}</p>)}
        </div>
      )}
      <div className="sources">
        <span>{text.details.sources}</span>
        {item.sources.map((source) => <p key={source}>{source}</p>)}
      </div>
    </aside>
  )
}

function ConstellationSketch({ feature, language }: { feature: ConstellationFeature; language: Language }) {
  const text = translations[language]
  const coordinates = feature.segments.flat()
  const referenceRa = coordinates[0]?.[0] ?? 0
  const projected = coordinates.map(([ra, dec]) => {
    let unwrappedRa = ra
    while (unwrappedRa - referenceRa > 180) unwrappedRa -= 360
    while (unwrappedRa - referenceRa < -180) unwrappedRa += 360
    return [unwrappedRa, dec] as const
  })
  const minRa = Math.min(...projected.map(([ra]) => ra))
  const maxRa = Math.max(...projected.map(([ra]) => ra))
  const minDec = Math.min(...projected.map(([, dec]) => dec))
  const maxDec = Math.max(...projected.map(([, dec]) => dec))
  const mapPoint = ([ra, dec]: number[]) => [
    12 + ((ra - minRa) / Math.max(maxRa - minRa, 0.001)) * 176,
    88 - ((dec - minDec) / Math.max(maxDec - minDec, 0.001)) * 76,
  ]
  const paths = feature.segments.map((segment) => segment.map((point, index) => {
    const [x, y] = mapPoint(point)
    return `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`
  }).join(' '))
  const uniqueStars = new Map<string, number[]>()
  feature.segments.flat().forEach((point) => uniqueStars.set(point.join(','), point))

  return (
    <svg viewBox="0 0 200 100" role="img" aria-label={`${feature.name} ${text.starPattern}`}>
      <path d="M10 15h180M10 50h180M10 85h180M20 8v84M100 8v84M180 8v84" className="chart-grid" />
      {paths.map((path, index) => <path key={index} d={path} className="chart-lines" />)}
      {[...uniqueStars.values()].map((point) => {
        const [x, y] = mapPoint(point)
        return <circle key={point.join(',')} cx={x} cy={y} r="1.8" className="chart-star" />
      })}
    </svg>
  )
}

function ConstellationNotebook({ language }: { language: Language }) {
  const text = translations[language]
  const mode = useUniverseStore((state) => state.mode)
  const selectedId = useUniverseStore((state) => state.selectedId)
  const selectObject = useUniverseStore((state) => state.selectObject)
  const [query, setQuery] = useState('')
  const [collapsed, setCollapsed] = useState(() => window.matchMedia('(max-width: 900px)').matches)
  const selectedFeature = constellationFeatures.find((feature) => constellationObjectId(feature.id) === selectedId)
  const selectedObject = constellationCatalog.find((item) => item.id === selectedId)
  const firstConstellation = constellationFeatures.find((feature) => feature.id === 'And') ?? constellationFeatures[0]
  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return constellationFeatures
    return constellationFeatures.filter((feature) =>
      `${feature.name} ${feature.officialName} ${feature.commonName} ${feature.id}`.toLowerCase().includes(normalized),
    )
  }, [query])

  useEffect(() => {
    if (mode === 'earthSky' && !selectedId) {
      selectObject(constellationObjectId(firstConstellation.id))
    }
  }, [firstConstellation, mode, selectedId, selectObject])

  if (mode !== 'earthSky' || (selectedId && !selectedFeature)) return null

  const starCount = selectedFeature ? new Set(selectedFeature.segments.flat().map((point) => point.join(','))).size : 0

  return (
    <aside className={`constellation-notebook ${collapsed ? 'collapsed' : ''}`}>
      <div className="notebook-heading">
        <div className="object-kicker">{text.cityPark}</div>
        <div className="notebook-title">
          <h2>{text.constellationGuide}</h2>
          <button
            className="notebook-collapse"
            onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? text.openGuide : text.collapseGuide}
            aria-expanded={!collapsed}
          >
            {collapsed ? text.open : text.hide}
          </button>
        </div>
        <p>{text.skyNote}</p>
      </div>
      {!collapsed && (
        <>
          <input
            className="notebook-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={text.findConstellation}
            aria-label={text.findConstellation}
          />
          <div className="constellation-list" aria-label={text.allConstellations}>
            {filtered.map((feature) => {
              const id = constellationObjectId(feature.id)
              return (
                <button key={feature.id} className={selectedId === id ? 'active' : ''} onClick={() => selectObject(id)}>
                  <span>{feature.name}</span><small>{feature.id}</small>
                </button>
              )
            })}
            {!filtered.length && <div className="no-results">{text.noConstellations}</div>}
          </div>
          {selectedFeature && selectedObject && (
            <article className="constellation-entry">
              <div className="entry-abbreviation">{selectedFeature.officialName} · {selectedFeature.id}</div>
              <h3>{selectedFeature.name}</h3>
              <div className="constellation-chart"><ConstellationSketch feature={selectedFeature} language={language} /></div>
              <dl className="object-data">
                <div><dt>{text.starLineGroups}</dt><dd>{selectedFeature.segments.length}</dd></div>
                <div><dt>{text.mappedStarPositions}</dt><dd>{starCount}</dd></div>
              </dl>
              <div className="facts">
                {selectedObject.facts.map((fact) => <p key={fact}>• {fact}</p>)}
              </div>
              <div className="sources">
                <span>{text.dataSources}</span>
                <p>IAU constellation list · D3-Celestial star-line data</p>
              </div>
              <p className="sky-accuracy-note">{text.skyAccuracy}</p>
            </article>
          )}
        </>
      )}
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
  const isEarthSky = mode === 'earthSky'
  const text = translations[language]

  useEffect(() => {
    window.localStorage.setItem('cosmos-language', language)
    document.documentElement.lang = language
  }, [language])

  const filters: ObjectType[] = ['planet', 'moon', 'spacecraft', 'star', 'constellation', 'dwarfPlanet']
  const cameraPresets: { id: CameraPreset; label: string }[] = [
    { id: 'perspective', label: text.cameraPresets.perspective },
    { id: 'top', label: text.cameraPresets.top },
    { id: 'side', label: text.cameraPresets.side },
  ]

  return (
    <main className="app-shell">
      <UniverseScene language={language} />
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

      <div className="hint">
        <span>{text.rotate} <b>{text.drag}</b></span>
        <i />
        <span>{text.pan} <b>{text.panKeys}</b></span>
        <i />
        <span>{text.touch} <b>{text.touchControls}</b></span>
      </div>

      <InfoPanel language={language} />
      <ConstellationNotebook language={language} />
    </main>
  )
}
