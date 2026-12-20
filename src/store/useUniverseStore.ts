import { create } from 'zustand'
import type { ObjectType } from '../types/object'

export type ViewMode = 'solar' | 'galaxy' | 'earthSky'
export type CameraPreset = 'perspective' | 'top' | 'side' | 'front'

interface UniverseState {
  mode: ViewMode
  selectedId: string | null
  hoveredId: string | null
  searchQuery: string
  activeFilters: ObjectType[]
  showOrbits: boolean
  showLabels: boolean
  realisticScale: boolean
  cameraRequest: number
  focusRequest: number
  cameraPreset: CameraPreset
  panRequest: { x: number; y: number }
  setMode: (mode: ViewMode) => void
  selectObject: (id: string | null) => void
  setHovered: (id: string | null) => void
  setSearchQuery: (query: string) => void
  toggleFilter: (type: ObjectType) => void
  setShowOrbits: (value: boolean) => void
  setShowLabels: (value: boolean) => void
  setRealisticScale: (value: boolean) => void
  resetCamera: () => void
  focusSelectedObject: () => void
  setCameraPreset: (preset: CameraPreset) => void
  panCamera: (x: number, y: number) => void
}

export const useUniverseStore = create<UniverseState>((set) => ({
  mode: 'solar',
  selectedId: null,
  hoveredId: null,
  searchQuery: '',
  activeFilters: [],
  showOrbits: true,
  showLabels: true,
  realisticScale: false,
  cameraRequest: 0,
  focusRequest: 0,
  cameraPreset: 'perspective',
  panRequest: { x: 0, y: 0 },
  setMode: (mode) => set((state) => ({ mode, selectedId: null, cameraRequest: state.cameraRequest + 1 })),
  selectObject: (selectedId) => set({ selectedId }),
  setHovered: (hoveredId) => set({ hoveredId }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  toggleFilter: (type) => set((state) => ({
    activeFilters: state.activeFilters.includes(type)
      ? state.activeFilters.filter((item) => item !== type)
      : [...state.activeFilters, type],
  })),
  setShowOrbits: (showOrbits) => set({ showOrbits }),
  setShowLabels: (showLabels) => set({ showLabels }),
  setRealisticScale: (realisticScale) => set({ realisticScale }),
  resetCamera: () => set((state) => ({
    cameraRequest: state.cameraRequest + 1,
    cameraPreset: 'perspective',
    selectedId: null,
  })),
  focusSelectedObject: () => set((state) => ({ focusRequest: state.focusRequest + 1 })),
  setCameraPreset: (cameraPreset) => set((state) => ({
    cameraPreset,
    cameraRequest: state.cameraRequest + 1,
    selectedId: null,
  })),
  panCamera: (x, y) => set((state) => ({
    panRequest: { x: state.panRequest.x + x, y: state.panRequest.y + y },
  })),
}))
