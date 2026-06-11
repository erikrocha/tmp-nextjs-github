'use client'

import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { RouteOption } from '@/lib/types'

interface BusRouteData {
  bus: { id: number; code: string; name: string; color: string }
  routes: {
    id: number
    name: string
    direction: string
    geometry: { geometry: GeoJSON.LineString; distance_meters: number } | null
    stops: { id: number; name: string; location: GeoJSON.Point; sequence: number; arrival_time_minutes: number }[]
  }[]
}

interface MapProps {
  origin: { lat: number; lng: number } | null
  destination: { lat: number; lng: number } | null
  routes: RouteOption[]
  busRouteData: BusRouteData | null
  selecting: 'origin' | 'destination' | null
  onSelectOrigin: (pos: { lat: number; lng: number }) => void
  onSelectDestination: (pos: { lat: number; lng: number }) => void
}

const DEFAULT_CENTER: [number, number] = [-23.5505, -46.6333]
const DEFAULT_ZOOM = 13

export default function Map({
  origin,
  destination,
  routes,
  busRouteData,
  selecting,
  onSelectOrigin,
  onSelectDestination,
}: MapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const markersRef = useRef<L.LayerGroup>(null!)
  const searchRoutesRef = useRef<L.LayerGroup>(null!)
  const busRoutesRef = useRef<L.LayerGroup>(null!)

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return

    const map = L.map(containerRef.current, {
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      zoomControl: true,
    })

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map)

    mapRef.current = map
    markersRef.current = L.layerGroup().addTo(map)
    searchRoutesRef.current = L.layerGroup().addTo(map)
    busRoutesRef.current = L.layerGroup().addTo(map)

    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    map.on('click', (e: L.LeafletMouseEvent) => {
      const pos = { lat: e.latlng.lat, lng: e.latlng.lng }
      if (selecting === 'origin') onSelectOrigin(pos)
      else if (selecting === 'destination') onSelectDestination(pos)
    })

    return () => {
      map.off('click')
    }
  }, [selecting, onSelectOrigin, onSelectDestination])

  useEffect(() => {
    const group = markersRef.current
    if (!group) return
    group.clearLayers()

    if (origin) {
      L.marker([origin.lat, origin.lng], {
        icon: L.divIcon({
          className: 'custom-marker',
          html: `<div style="background:#16A34A;color:#fff;padding:4px 10px;border-radius:20px;font-size:13px;font-weight:600;white-space:nowrap;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.3)">ORIGEM</div>`,
          iconSize: [80, 30],
          iconAnchor: [40, 15],
        }),
      }).addTo(group)
    }

    if (destination) {
      L.marker([destination.lat, destination.lng], {
        icon: L.divIcon({
          className: 'custom-marker',
          html: `<div style="background:#DC2626;color:#fff;padding:4px 10px;border-radius:20px;font-size:13px;font-weight:600;white-space:nowrap;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.3)">DESTINO</div>`,
          iconSize: [86, 30],
          iconAnchor: [43, 15],
        }),
      }).addTo(group)
    }
  }, [origin, destination])

  useEffect(() => {
    const group = searchRoutesRef.current
    if (!group) return
    group.clearLayers()

    if (!routes.length) return

    const bounds = L.latLngBounds([])
    if (origin) bounds.extend([origin.lat, origin.lng])
    if (destination) bounds.extend([destination.lat, destination.lng])

    routes.forEach((option) => {
      option.segments.forEach((segment) => {
        const coords = segment.geometry.coordinates.map(
          (c) => [c[1], c[0]] as [number, number]
        )
        if (coords.length < 2) return

        coords.forEach(c => bounds.extend(c))

        if (segment.type === 'walk') {
          L.polyline(coords, {
            color: '#6B7280',
            weight: 3,
            dashArray: '8, 8',
            opacity: 0.8,
          }).addTo(group)
        } else {
          const color = segment.bus?.color ?? '#2563EB'
          L.polyline(coords, {
            color,
            weight: 5,
            opacity: 0.9,
          }).addTo(group)

          segment.stops?.forEach((s) => {
            const sc = s.location.coordinates
            L.circleMarker([sc[1], sc[0]], {
              radius: 4,
              color: '#fff',
              weight: 2,
              fillColor: color,
              fillOpacity: 1,
            }).addTo(group)
          })
        }
      })
    })

    if (bounds.isValid()) {
      mapRef.current?.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 })
    }
  }, [routes, origin, destination])

  useEffect(() => {
    const group = busRoutesRef.current
    if (!group) return
    group.clearLayers()

    if (!busRouteData) return

    const bounds = L.latLngBounds([])

    busRouteData.routes.forEach((route) => {
      if (!route.geometry) return

      const coords = route.geometry.geometry.coordinates.map(
        (c) => [c[1], c[0]] as [number, number]
      )
      if (coords.length < 2) return

      coords.forEach(c => bounds.extend(c))

      L.polyline(coords, {
        color: busRouteData.bus.color,
        weight: 6,
        opacity: 0.85,
      }).addTo(group)

      route.stops.forEach((s) => {
        const sc = s.location.coordinates
        bounds.extend([sc[1], sc[0]])

        L.circleMarker([sc[1], sc[0]], {
          radius: 6,
          color: '#fff',
          weight: 3,
          fillColor: busRouteData.bus.color,
          fillOpacity: 1,
        }).addTo(group)

        L.tooltip({
          permanent: false,
          direction: 'top',
          offset: [0, -8],
        })
          .setContent(
            `<div style="font-size:12px;font-weight:600">${s.name}</div>`
          )
      })
    })

    if (bounds.isValid()) {
      mapRef.current?.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 })
    }
  }, [busRouteData])

  return (
    <div
      ref={containerRef}
      className="w-full h-full min-h-[400px]"
      style={{ cursor: selecting ? 'crosshair' : 'grab' }}
    />
  )
}
