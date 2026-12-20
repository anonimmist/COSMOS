import { useEffect, useMemo, useState } from 'react'
import { useUniverseStore } from '../store/useUniverseStore'
import {
  getLocalizedConstellationCard,
  localizedConstellationAliases,
  localizeConstellationName,
  normalizeSearchText,
  type Language,
} from '../data/localization'
import { constellationCatalog, constellationFeatures, constellationObjectId, type ConstellationFeature } from '../data/constellationCatalog'
import type { UiText } from '../data/uiTranslations'

interface ConstellationNotebookProps {
  language: Language
  text: UiText
  skyPaused: boolean
  skySpeed: number
  onSkyPausedChange: (paused: boolean) => void
  onSkySpeedChange: (speed: number) => void
}

function ConstellationSketch({ feature, language, text }: {
  feature: ConstellationFeature
  language: Language
  text: UiText
}) {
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
  const name = localizeConstellationName(feature.id, feature.name, language)

  return (
    <svg viewBox="0 0 200 100" role="img" aria-label={`${name} ${text.starPattern}`}>
      <path d="M10 15h180M10 50h180M10 85h180M20 8v84M100 8v84M180 8v84" className="chart-grid" />
      {paths.map((path, index) => <path key={index} d={path} className="chart-lines" />)}
      {[...uniqueStars.values()].map((point) => {
        const [x, y] = mapPoint(point)
        return <circle key={point.join(',')} cx={x} cy={y} r="1.8" className="chart-star" />
      })}
    </svg>
  )
}

export default function ConstellationNotebook({
  language,
  text,
  skyPaused,
  skySpeed,
  onSkyPausedChange,
  onSkySpeedChange,
}: ConstellationNotebookProps) {
  const mode = useUniverseStore((state) => state.mode)
  const selectedId = useUniverseStore((state) => state.selectedId)
  const selectObject = useUniverseStore((state) => state.selectObject)
  const [query, setQuery] = useState('')
  const [collapsed, setCollapsed] = useState(() => window.matchMedia('(max-width: 900px)').matches)
  const selectedFeature = constellationFeatures.find((feature) => constellationObjectId(feature.id) === selectedId)
  const selectedObject = constellationCatalog.find((item) => item.id === selectedId)
  const firstConstellation = constellationFeatures.find((feature) => feature.id === 'And') ?? constellationFeatures[0]
  const filtered = useMemo(() => {
    const normalized = normalizeSearchText(query)
    if (!normalized) return constellationFeatures
    return constellationFeatures.filter((feature) => {
      const localizedName = localizeConstellationName(feature.id, feature.name, 'ru')
      const names = [
        feature.name, feature.officialName, feature.commonName, feature.genitive, feature.id,
        localizedName, ...localizedConstellationAliases(feature.id, 'ru'),
      ]
      return names.some((name) => normalizeSearchText(name).includes(normalized))
    })
  }, [language, query])

  useEffect(() => {
    if (mode === 'earthSky' && !selectedId) selectObject(constellationObjectId(firstConstellation.id))
  }, [firstConstellation, mode, selectedId, selectObject])

  if (mode !== 'earthSky' || (selectedId && !selectedFeature)) return null

  const starCount = selectedFeature ? new Set(selectedFeature.segments.flat().map((point) => point.join(','))).size : 0
  const legacyFacts = selectedFeature && (selectedFeature.id === 'Ori' || selectedFeature.id === 'UMa')
    ? selectedObject?.facts.slice(0, 2) ?? []
    : []
  const card = selectedFeature
    ? getLocalizedConstellationCard(
        selectedFeature.id,
        selectedFeature.name,
        starCount,
        selectedFeature.segments.length,
        legacyFacts,
        language,
      )
    : null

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
          <div className="sky-motion-controls">
            <button
              className="sky-pause-button"
              onClick={() => onSkyPausedChange(!skyPaused)}
              aria-label={skyPaused ? text.resumeSky : text.pauseSky}
              title={skyPaused ? text.resumeSky : text.pauseSky}
            >
              <span aria-hidden="true">{skyPaused ? '▶' : 'Ⅱ'}</span>
              {skyPaused ? text.resumeSky : text.pauseSky}
            </button>
            <div className="sky-speed-control" role="group" aria-label={text.speed}>
              {[0.5, 1, 2].map((speed) => (
                <button
                  key={speed}
                  className={skySpeed === speed ? 'active' : ''}
                  onClick={() => onSkySpeedChange(speed)}
                  aria-pressed={skySpeed === speed}
                >
                  {speed === 0.5 ? text.speedHalf : speed === 1 ? text.speedNormal : text.speedDouble}
                </button>
              ))}
            </div>
          </div>
          <small className="sky-sweep-note">{text.skySweep}</small>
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
                  <span>{localizeConstellationName(feature.id, feature.name, language)}</span><small>{feature.id}</small>
                </button>
              )
            })}
            {!filtered.length && <div className="no-results">{text.noConstellations}</div>}
          </div>
          {selectedFeature && selectedObject && card && (
            <article className="constellation-entry">
              <div className="entry-abbreviation">{selectedFeature.officialName} · {selectedFeature.id}</div>
              <h3>{card.name}</h3>
              <div className="constellation-chart"><ConstellationSketch feature={selectedFeature} language={language} text={text} /></div>
              <p className="object-description">{card.description}</p>
              <dl className="object-data">
                <div><dt>{text.starLineGroups}</dt><dd>{selectedFeature.segments.length}</dd></div>
                <div><dt>{text.mappedStarPositions}</dt><dd>{starCount}</dd></div>
              </dl>
              <div className="facts">
                {card.facts.map((fact) => <p key={fact}>• {fact}</p>)}
              </div>
              <div className="sources">
                <span>{text.dataSources}</span>
                {card.sources.map((source) => <p key={source}>{source}</p>)}
              </div>
              <p className="sky-accuracy-note">{text.skyAccuracy}</p>
            </article>
          )}
        </>
      )}
    </aside>
  )
}
