import { type NextRequest } from 'next/server'
import {
  findNearbyStops,
  getRoutesThroughStops,
  getRouteGeometry,
  getRouteStops,
  getTransferStops,
  getStopById,
} from '@/lib/db'
import type { Bus, RouteOption, RouteSegment } from '@/lib/types'

const WALK_SPEED_MS = 1.389

function walkingSegment(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number },
): RouteSegment {
  const R = 6371000
  const dLat = ((to.lat - from.lat) * Math.PI) / 180
  const dLng = ((to.lng - from.lng) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((from.lat * Math.PI) / 180) * Math.cos((to.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2
  const distance = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

  return {
    type: 'walk',
    distance_meters: Math.round(distance),
    duration_minutes: Math.max(1, Math.round(distance / WALK_SPEED_MS / 60)),
    geometry: {
      type: 'LineString',
      coordinates: [[from.lng, from.lat], [to.lng, to.lat]],
    },
  }
}

export async function POST(request: NextRequest) {
  try {
    const { origin, destination } = await request.json()

    if (!origin || !destination) {
      return Response.json({ error: 'origin and destination are required' }, { status: 400 })
    }

    const originStops = await findNearbyStops(origin.lng, origin.lat)
    const destStops = await findNearbyStops(destination.lng, destination.lat)

    if (originStops.length === 0 || destStops.length === 0) {
      return Response.json({
        origin,
        destination,
        options: [],
        message: 'No stops near the selected points',
      })
    }

    const options: RouteOption[] = []

    const originStopIds = originStops.map(s => s.id)
    const destStopIds = destStops.map(s => s.id)

    const routesThroughOrigin = await getRoutesThroughStops(originStopIds)
    const routesThroughDest = await getRoutesThroughStops(destStopIds)

    for (const oStop of originStops) {
      const oRoutes = routesThroughOrigin.filter(r => r.stop_id === oStop.id)

      for (const dStop of destStops) {
        const dRoutes = routesThroughDest.filter(r => r.stop_id === dStop.id)

        for (const oR of oRoutes) {
          const matching = dRoutes.find(dr => dr.route_id === oR.route_id && dr.sequence > oR.sequence)
          if (!matching) continue

          const geometry = await getRouteGeometry(matching.route_id)
          const routeStops = await getRouteStops(matching.route_id)

          const filteredStops = routeStops.filter(
            s => s.sequence >= oR.sequence && s.sequence <= matching.sequence
          )

          const bus: Bus = {
            id: oR.bus_id,
            code: oR.bus_code,
            name: oR.bus_name,
            color: oR.bus_color,
            city_id: 1,
          }

          const segments: RouteSegment[] = []

          const walkToStop = walkingSegment(
            { lat: origin.lat, lng: origin.lng },
            { lat: oStop.location.coordinates[1], lng: oStop.location.coordinates[0] },
          )
          if (walkToStop.distance_meters > 20) segments.push(walkToStop)

          segments.push({
            type: 'bus',
            distance_meters: geometry ? geometry.distance_meters ?? 0 : 0,
            duration_minutes: matching.arrival_time_minutes - oR.arrival_time_minutes,
            bus,
            geometry: geometry?.geometry ?? { type: 'LineString', coordinates: [] },
            from_stop: { id: oStop.id, name: oStop.name, location: oStop.location, city_id: oStop.city_id },
            to_stop: { id: dStop.id, name: dStop.name, location: dStop.location, city_id: dStop.city_id },
            stops: filteredStops,
          })

          const walkFromStop = walkingSegment(
            { lat: dStop.location.coordinates[1], lng: dStop.location.coordinates[0] },
            { lat: destination.lat, lng: destination.lng },
          )
          if (walkFromStop.distance_meters > 20) segments.push(walkFromStop)

          const totalDistance = segments.reduce((s, seg) => s + seg.distance_meters, 0)
          const totalDuration = segments.reduce((s, seg) => s + seg.duration_minutes, 0)

          options.push({
            segments,
            total_duration_minutes: totalDuration,
            total_distance_meters: totalDistance,
            transfers: 0,
          })
        }
      }
    }

    const allOriginRouteIds = [...new Set(routesThroughOrigin.map(r => r.route_id))]
    const allDestRouteIds = [...new Set(routesThroughDest.map(r => r.route_id))]

    if (allOriginRouteIds.length > 0 && allDestRouteIds.length > 0) {
      const transfers = await getTransferStops(allOriginRouteIds, allDestRouteIds)

      const processedPairs = new Set<string>()

      for (const row of transfers) {
        const key = `${row.origin_route_id}-${row.dest_route_id}-${row.transfer_stop_id}`
        if (processedPairs.has(key)) continue
        processedPairs.add(key)

        const oR = routesThroughOrigin.find(
          r => r.route_id === row.origin_route_id && r.stop_id === row.transfer_stop_id
        )
        const dR = routesThroughDest.find(
          r => r.route_id === row.dest_route_id && r.stop_id === row.transfer_stop_id
        )

        if (!oR || !dR) continue

        const oOriginStopRow = routesThroughOrigin.find(
          r => r.route_id === row.origin_route_id && originStopIds.includes(r.stop_id)
        )
        const dDestStopRow = routesThroughDest.find(
          r => r.route_id === row.dest_route_id && destStopIds.includes(r.stop_id)
        )

        if (!oOriginStopRow || !dDestStopRow) continue
        if (oR.sequence <= oOriginStopRow.sequence) continue
        if (dR.sequence >= dDestStopRow.sequence) continue

        const oOriginStop = originStops.find(s => s.id === oOriginStopRow.stop_id)
        const dDestStop = destStops.find(s => s.id === dDestStopRow.stop_id)
        const tStop = await getStopById(row.transfer_stop_id)
        if (!oOriginStop || !dDestStop || !tStop) continue

        const oGeometry = await getRouteGeometry(row.origin_route_id)
        const dGeometry = await getRouteGeometry(row.dest_route_id)

        const oRouteStopsData = await getRouteStops(row.origin_route_id)
        const dRouteStopsData = await getRouteStops(row.dest_route_id)

        const oFiltered = oRouteStopsData.filter(
          s => s.sequence >= oOriginStopRow.sequence && s.sequence <= oR.sequence
        )
        const dFiltered = dRouteStopsData.filter(
          s => s.sequence >= dR.sequence && s.sequence <= dDestStopRow.sequence
        )

        const oBus: Bus = {
          id: oR.bus_id,
          code: oR.bus_code,
          name: oR.bus_name,
          color: oR.bus_color,
          city_id: 1,
        }
        const dBus: Bus = {
          id: dR.bus_id,
          code: dR.bus_code,
          name: dR.bus_name,
          color: dR.bus_color,
          city_id: 1,
        }

        const segments: RouteSegment[] = []

        const walkToStop = walkingSegment(
          { lat: origin.lat, lng: origin.lng },
          { lat: oOriginStop.location.coordinates[1], lng: oOriginStop.location.coordinates[0] },
        )
        if (walkToStop.distance_meters > 20) segments.push(walkToStop)

        segments.push({
          type: 'bus',
          distance_meters: oGeometry ? oGeometry.distance_meters ?? 0 : 0,
          duration_minutes: oR.arrival_time_minutes - oOriginStopRow.arrival_time_minutes,
          bus: oBus,
          geometry: oGeometry?.geometry ?? { type: 'LineString', coordinates: [] },
          from_stop: {
            id: oOriginStop.id, name: oOriginStop.name,
            location: oOriginStop.location, city_id: oOriginStop.city_id,
          },
          to_stop: {
            id: tStop.id, name: tStop.name,
            location: tStop.location, city_id: tStop.city_id,
          },
          stops: oFiltered,
        })

        const walkTransfer = walkingSegment(
          { lat: tStop.location.coordinates[1], lng: tStop.location.coordinates[0] },
          { lat: tStop.location.coordinates[1], lng: tStop.location.coordinates[0] },
        )
        walkTransfer.distance_meters = 0
        walkTransfer.duration_minutes = 3
        segments.push(walkTransfer)

        segments.push({
          type: 'bus',
          distance_meters: dGeometry ? dGeometry.distance_meters ?? 0 : 0,
          duration_minutes: dDestStopRow.arrival_time_minutes - dR.arrival_time_minutes,
          bus: dBus,
          geometry: dGeometry?.geometry ?? { type: 'LineString', coordinates: [] },
          from_stop: {
            id: tStop.id, name: tStop.name,
            location: tStop.location, city_id: tStop.city_id,
          },
          to_stop: {
            id: dDestStop.id, name: dDestStop.name,
            location: dDestStop.location, city_id: dDestStop.city_id,
          },
          stops: dFiltered,
        })

        const walkFromStop = walkingSegment(
          { lat: dDestStop.location.coordinates[1], lng: dDestStop.location.coordinates[0] },
          { lat: destination.lat, lng: destination.lng },
        )
        if (walkFromStop.distance_meters > 20) segments.push(walkFromStop)

        const totalDistance = segments.reduce((s, seg) => s + seg.distance_meters, 0)
        const totalDuration = segments.reduce((s, seg) => s + seg.duration_minutes, 0)

        options.push({
          segments,
          total_duration_minutes: totalDuration,
          total_distance_meters: totalDistance,
          transfers: 1,
        })
      }
    }

    options.sort((a, b) => a.total_duration_minutes - b.total_duration_minutes)

    return Response.json({
      origin,
      destination,
      options: options.slice(0, 5),
    })
  } catch (error) {
    console.error('Route search error:', error)
    return Response.json({ error: 'Internal server error' }, { status: 500 })
  }
}
