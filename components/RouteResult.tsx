'use client'

import type { RouteOption } from '@/lib/types'

interface RouteResultProps {
  routes: RouteOption[]
  error: string | null
  loading: boolean
}

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m > 0 ? `${h}h${m}` : `${h}h`
}

function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} m`
  return `${(meters / 1000).toFixed(1)} km`
}

export default function RouteResult({ routes, error, loading }: RouteResultProps) {
  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          Buscando rotas...
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-4 text-sm text-red-600 bg-red-50 border-t">
        {error}
      </div>
    )
  }

  if (!routes.length) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-400 text-sm p-4 text-center">
        Selecione origem e destino para buscar rotas
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto divide-y">
      <div className="p-3 text-xs text-gray-500 font-medium">
        {routes.length} rota{routes.length > 1 ? 's' : ''} encontrada{routes.length > 1 ? 's' : ''}
      </div>

      {routes.map((option, idx) => (
        <div key={idx} className="p-4 hover:bg-gray-50 transition-colors">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-gray-900">
                {formatDuration(option.total_duration_minutes)}
              </span>
              <span className="text-xs text-gray-400">
                {formatDistance(option.total_distance_meters)}
              </span>
            </div>
            <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
              {option.transfers === 0
                ? 'Direto'
                : `${option.transfers} transbordo${option.transfers > 1 ? 's' : ''}`}
            </span>
          </div>

          <div className="space-y-2">
            {option.segments.map((seg, sIdx) => (
              <div key={sIdx} className="flex items-start gap-3">
                <div className="flex flex-col items-center shrink-0">
                  <div
                    className={`w-3 h-3 rounded-full border-2 ${
                      seg.type === 'walk'
                        ? 'border-gray-400 bg-white'
                        : ''
                    }`}
                    style={
                      seg.type === 'bus'
                        ? { borderColor: seg.bus?.color, backgroundColor: seg.bus?.color }
                        : undefined
                    }
                  />
                  {sIdx < option.segments.length - 1 && (
                    <div
                      className={`w-0.5 h-8 ${
                        seg.type === 'walk' ? 'border-l-2 border-dashed border-gray-300' : ''
                      }`}
                      style={
                        seg.type === 'bus'
                          ? { backgroundColor: seg.bus?.color, width: 2 }
                          : undefined
                      }
                    />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  {seg.type === 'walk' ? (
                    <div className="text-sm text-gray-500">
                      <span className="font-medium">Caminhar</span>
                      <span className="ml-2 text-xs">
                        {formatDistance(seg.distance_meters)} · {seg.duration_minutes} min
                      </span>
                    </div>
                  ) : (
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {seg.bus?.code}
                        <span className="ml-1.5 text-xs text-gray-500">
                          {seg.bus?.name ?? seg.bus?.code}
                        </span>
                      </div>
                      <div className="text-xs text-gray-400 mt-0.5">
                        {seg.from_stop?.name} → {seg.to_stop?.name}
                      </div>
                      {seg.stops && seg.stops.length > 0 && (
                        <div className="text-xs text-gray-400 mt-0.5">
                          {seg.stops.length} paradas · {seg.duration_minutes} min
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
