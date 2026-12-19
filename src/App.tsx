import { useMemo, useState } from 'react'
import UniverseScene from './scene/UniverseScene'
import objects from './data/objects.json'
import moons from './data/moons.json'
import type { ObjectType, UniverseObject } from './types/object'
import { useUniverseStore, type CameraPreset, type ViewMode } from './store/useUniverseStore'

const catalogue = [...objects, ...moons] as UniverseObject[]

const typeNames: Record<ObjectType, string> = {
  star: 'Звезда',
  planet: 'Планета',
  moon: 'Спутник',
  dwarfPlanet: 'Карликовая планета',
  constellation: 'Созвездие',
  exoplanet: 'Экзопланета',
  asteroid: 'Астероид',
  comet: 'Комета',
}

const modeNames: Record<ViewMode, string> = {
  solar: 'Солнечная система',
  galaxy: 'Млечный Путь',
  stars: 'Звёзды',
  exoplanets: 'Экзопланеты',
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
        placeholder="Поиск по космосу"
        aria-label="Поиск объекта"
      />
      {open && searchQuery && (
        <div className="search-results">
          {matches.length ? matches.map((item) => (
            <button key={item.id} onClick={() => choose(item)}>
              <span className={`result-dot ${item.type}`} />
              <span><strong>{item.name}</strong><small>{typeNames[item.type]}</small></span>
            </button>
          )) : <div className="no-results">Ничего не найдено</div>}
        </div>
      )}
    </div>
  )
}

function InfoPanel() {
  const selectedId = useUniverseStore((state) => state.selectedId)
  const selectObject = useUniverseStore((state) => state.selectObject)
  const item = catalogue.find((object) => object.id === selectedId)
  if (!item) return null

  const rows = [
    ['Масса', item.mass],
    ['Радиус / диаметр', item.radius],
    ['Расстояние от Солнца', item.distanceFromSun],
    ['Расстояние от Земли', item.distanceFromEarth],
    ['Орбитальный период', item.orbitalPeriod],
    ['Период вращения', item.rotationPeriod],
    ['Температура', item.temperature],
    ['Год открытия', item.discoveredYear],
  ].filter(([, value]) => value !== null)

  return (
    <aside className="info-panel">
      <button className="close-panel" onClick={() => selectObject(null)} aria-label="Закрыть">×</button>
      <div className="object-kicker">{typeNames[item.type]}</div>
      <h2>{item.name}</h2>
      {item.imageUrl
        ? <img className="object-image" src={item.imageUrl} alt={item.name} />
        : <div className="object-illustration" style={{ '--object-color': item.color ?? '#7da7ff' } as React.CSSProperties}>
            <span />
          </div>}
      <p className="object-description">{item.description}</p>
      <dl className="object-data">
        {rows.map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
        {!rows.length && <div><dt>Данные</dt><dd>Нет точных данных</dd></div>}
      </dl>
      {item.facts.length > 0 && (
        <div className="facts">
          <h3>Интересные факты</h3>
          {item.facts.map((fact) => <p key={fact}>• {fact}</p>)}
        </div>
      )}
      <div className="sources">
        <span>Источники</span>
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

  const filters: ObjectType[] = ['planet', 'moon', 'star', 'constellation', 'exoplanet', 'dwarfPlanet']
  const cameraPresets: { id: CameraPreset; label: string }[] = [
    { id: 'perspective', label: 'Перспектива' },
    { id: 'top', label: 'Сверху' },
    { id: 'side', label: 'Сбоку' },
  ]

  return (
    <main className="app-shell">
      <UniverseScene />
      <header className="topbar">
        <div className="brand"><span className="brand-mark">◉</span><div><strong>Космический</strong><small>АТЛАС</small></div></div>
        <SearchBox />
        <button className="filter-button" onClick={() => setFiltersOpen((value) => !value)} aria-label="Фильтры">
          <svg viewBox="0 0 24 24"><path d="M3 5h18v2H3V5Zm3 6h12v2H6v-2Zm4 6h4v2h-4v-2Z"/></svg>
          <span>Фильтры</span>
          {activeFilters.length > 0 && <b>{activeFilters.length}</b>}
        </button>
      </header>

      <nav className="mode-nav" aria-label="Режимы просмотра">
        {(Object.keys(modeNames) as ViewMode[]).map((modeKey) => (
          <button key={modeKey} className={mode === modeKey ? 'active' : ''} onClick={() => setMode(modeKey)}>
            {modeNames[modeKey]}
          </button>
        ))}
      </nav>

      {filtersOpen && (
        <div className="filter-panel">
          <div className="filter-heading"><strong>Показывать</strong><button onClick={() => setFiltersOpen(false)}>×</button></div>
          {filters.map((type) => (
            <button key={type} className={activeFilters.includes(type) ? 'active' : ''} onClick={() => toggleFilter(type)}>
              <span className={`filter-dot ${type}`} />{typeNames[type]}
            </button>
          ))}
        </div>
      )}

      <div className="control-stack">
        <button className="icon-button" onClick={resetCamera} title="Сбросить камеру" aria-label="Сбросить камеру">
          <svg viewBox="0 0 24 24"><path d="M12 5V2L8 6l4 4V7a5 5 0 1 1-4.58 7H5.33A7 7 0 1 0 12 5Z"/></svg>
        </button>
        <button className={`toggle-button ${showOrbits ? 'active' : ''}`} onClick={() => setShowOrbits(!showOrbits)} title="Орбиты">
          <svg viewBox="0 0 24 24"><ellipse cx="12" cy="12" rx="9" ry="5" fill="none" stroke="currentColor" strokeWidth="1.5"/><circle cx="12" cy="12" r="2"/></svg>
        </button>
        <button className={`toggle-button ${showLabels ? 'active' : ''}`} onClick={() => setShowLabels(!showLabels)} title="Названия">
          <svg viewBox="0 0 24 24"><path d="M4 5h16v10H8l-4 4V5Zm3 4h10v2H7V9Zm0 4h7v2H7v-2Z"/></svg>
        </button>
      </div>

      <div className="move-pad" aria-label="Перемещение камеры">
        <span>ПЕРЕМЕЩЕНИЕ</span>
        <div>
          <button onClick={() => panCamera(0, 1)} aria-label="Передвинуть вверх">↑</button>
          <button onClick={() => panCamera(-1, 0)} aria-label="Передвинуть влево">←</button>
          <button onClick={() => panCamera(1, 0)} aria-label="Передвинуть вправо">→</button>
          <button onClick={() => panCamera(0, -1)} aria-label="Передвинуть вниз">↓</button>
        </div>
      </div>

      <div className="camera-views" aria-label="Ракурс камеры">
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
        <span className={!realisticScale ? 'active' : ''}>Красивый масштаб</span>
        <i><b className={realisticScale ? 'right' : ''}/></i>
        <span className={realisticScale ? 'active' : ''}>Реалистичный</span>
      </button>

      <div className="hint">
        <span>Вращение <b>перетаскивание</b></span>
        <i />
        <span>Панорама <b>WASD / ←↑↓→</b></span>
        <i />
        <span>Тач <b>1 палец: вращение · 2: зум / панорама</b></span>
      </div>

      <InfoPanel />
    </main>
  )
}
