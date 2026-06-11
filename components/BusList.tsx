'use client'

import { useEffect, useState } from 'react'

export interface Bus {
  id: number
  code: string
  name: string
  color: string
}

interface BusListProps {
  selectedBusId: number | null
  onSelectBus: (busId: number | null) => void
  onBusData: (data: {
    bus: Bus
    routes: {
      id: number
      name: string
      direction: string
      geometry: { geometry: GeoJSON.LineString; distance_meters: number } | null
      stops: { id: number; name: string; location: GeoJSON.Point; sequence: number; arrival_time_minutes: number }[]
    }[]
  } | null) => void
}

export default function BusList({ selectedBusId, onSelectBus, onBusData }: BusListProps) {
  const [buses, setBuses] = useState<Bus[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetch('/api/buses')
      .then(r => r.json())
      .then(data => setBuses(data.buses ?? []))
      .catch(console.error)
  }, [])

  async function handleClick(busId: number) {
    if (selectedBusId === busId) {
      onSelectBus(null)
      onBusData(null)
      return
    }
    onSelectBus(busId)
    setLoading(true)
    try {
      const res = await fetch(`/api/buses/${busId}`)
      const data = await res.json()
      onBusData(data)
    } catch (e) {
      console.error(e)
      onBusData(null)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="border-t">
      <div className="p-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
        Linhas de Ônibus
      </div>
      <div className="space-y-0.5 px-2 pb-3">
        {buses.map((bus) => (
          <button
            key={bus.id}
            onClick={() => handleClick(bus.id)}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors ${
              selectedBusId === bus.id
                ? 'bg-gray-100 ring-1 ring-gray-300'
                : 'hover:bg-gray-50'
            }`}
          >
            <div
              className="w-4 h-4 rounded-full shrink-0 border-2 border-white shadow-sm"
              style={{ backgroundColor: bus.color }}
            />
            <div className="min-w-0">
              <div className="text-sm font-semibold text-gray-900">
                {bus.code}
              </div>
              <div className="text-xs text-gray-500 truncate">
                {bus.name}
              </div>
            </div>
            {selectedBusId === bus.id && loading && (
              <div className="ml-auto w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            )}
          </button>
        ))}
      </div>
    </div>
  )
}
