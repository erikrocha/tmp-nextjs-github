'use client'

import { useState, useCallback } from 'react'
import dynamic from 'next/dynamic'
import RouteSelector from '@/components/RouteSelector'
import RouteResult from '@/components/RouteResult'
import type { RouteOption } from '@/lib/types'

const Map = dynamic(() => import('@/components/Map'), { ssr: false })

export default function Home() {
  const [origin, setOrigin] = useState<{ lat: number; lng: number } | null>(null)
  const [destination, setDestination] = useState<{ lat: number; lng: number } | null>(null)
  const [selecting, setSelecting] = useState<'origin' | 'destination' | null>(null)
  const [routes, setRoutes] = useState<RouteOption[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSearch = useCallback(async () => {
    if (!origin || !destination) return
    setLoading(true)
    setError(null)
    setRoutes([])
    try {
      const res = await fetch('/api/routes/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ origin, destination }),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error ?? 'Erro ao buscar rotas')
      }
      const data = await res.json()
      setRoutes(data.options ?? [])
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro desconhecido')
    } finally {
      setLoading(false)
    }
  }, [origin, destination])

  return (
    <div className="flex h-screen w-screen overflow-hidden">
      <div className="w-96 flex flex-col border-r border-gray-200 bg-white shrink-0">
        <RouteSelector
          origin={origin}
          destination={destination}
          setOrigin={setOrigin}
          setDestination={setDestination}
          selecting={selecting}
          setSelecting={setSelecting}
          onSearch={handleSearch}
          loading={loading}
        />
        <RouteResult routes={routes} error={error} loading={loading} />
      </div>
      <div className="flex-1 relative">
        <Map
          origin={origin}
          destination={destination}
          routes={routes}
          selecting={selecting}
          onSelectOrigin={setOrigin}
          onSelectDestination={setDestination}
        />
      </div>
    </div>
  )
}
