'use client'

import { useState } from 'react'

interface RouteSelectorProps {
  origin: { lat: number; lng: number } | null
  destination: { lat: number; lng: number } | null
  setOrigin: (pos: { lat: number; lng: number } | null) => void
  setDestination: (pos: { lat: number; lng: number } | null) => void
  selecting: 'origin' | 'destination' | null
  setSelecting: (mode: 'origin' | 'destination' | null) => void
  onSearch: () => void
  loading: boolean
}

export default function RouteSelector({
  origin,
  destination,
  setOrigin,
  setDestination,
  selecting,
  setSelecting,
  onSearch,
  loading,
}: RouteSelectorProps) {
  const [originText, setOriginText] = useState('')
  const [destText, setDestText] = useState('')

  function parseCoords(text: string): { lat: number; lng: number } | null {
    const parts = text.split(',').map(s => s.trim())
    if (parts.length !== 2) return null
    const lat = parseFloat(parts[0])
    const lng = parseFloat(parts[1])
    if (isNaN(lat) || isNaN(lng)) return null
    return { lat, lng }
  }

  function handleOriginInput(value: string) {
    setOriginText(value)
    const coords = parseCoords(value)
    setOrigin(coords)
  }

  function handleDestInput(value: string) {
    setDestText(value)
    const coords = parseCoords(value)
    setDestination(coords)
  }

  function handleClearOrigin() {
    setOrigin(null)
    setOriginText('')
  }

  function handleClearDestination() {
    setDestination(null)
    setDestText('')
  }

  return (
    <div className="p-4 border-b space-y-3">
      <h2 className="text-lg font-semibold text-gray-900">Bus Routes</h2>

      <div className="space-y-2">
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">
            Origem
          </label>
          {origin ? (
            <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
              <div className="w-2 h-2 rounded-full bg-green-600 shrink-0" />
              <span className="text-sm text-green-800 flex-1 truncate">
                {origin.lat.toFixed(4)}, {origin.lng.toFixed(4)}
              </span>
              <button
                onClick={handleClearOrigin}
                className="text-gray-400 hover:text-gray-600 text-sm"
              >
                ✕
              </button>
            </div>
          ) : (
            <div className="flex gap-1">
              <input
                type="text"
                value={originText}
                onChange={(e) => handleOriginInput(e.target.value)}
                placeholder="lat, lng ou clique no mapa"
                className="flex-1 text-sm border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
              <button
                onClick={() => setSelecting(selecting === 'origin' ? null : 'origin')}
                className={`px-3 py-2 text-sm rounded-lg border transition-colors ${
                  selecting === 'origin'
                    ? 'bg-green-600 text-white border-green-600'
                    : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                }`}
              >
                {selecting === 'origin' ? '✓' : '📍'}
              </button>
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">
            Destino
          </label>
          {destination ? (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              <div className="w-2 h-2 rounded-full bg-red-600 shrink-0" />
              <span className="text-sm text-red-800 flex-1 truncate">
                {destination.lat.toFixed(4)}, {destination.lng.toFixed(4)}
              </span>
              <button
                onClick={handleClearDestination}
                className="text-gray-400 hover:text-gray-600 text-sm"
              >
                ✕
              </button>
            </div>
          ) : (
            <div className="flex gap-1">
              <input
                type="text"
                value={destText}
                onChange={(e) => handleDestInput(e.target.value)}
                placeholder="lat, lng ou clique no mapa"
                className="flex-1 text-sm border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
              <button
                onClick={() => setSelecting(selecting === 'destination' ? null : 'destination')}
                className={`px-3 py-2 text-sm rounded-lg border transition-colors ${
                  selecting === 'destination'
                    ? 'bg-red-600 text-white border-red-600'
                    : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                }`}
              >
                {selecting === 'destination' ? '✓' : '📍'}
              </button>
            </div>
          )}
        </div>
      </div>

      <button
        onClick={onSearch}
        disabled={!origin || !destination || loading}
        className="w-full py-2.5 text-sm font-semibold rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800"
      >
        {loading ? 'Buscando...' : 'Buscar Rotas'}
      </button>
    </div>
  )
}
