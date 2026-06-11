import { getSupabase } from '@/lib/supabase'

interface NearbyStop {
  id: number
  name: string
  city_id: number
  location: GeoJSON.Point
  distance: number
}

interface RouteThroughStop {
  route_id: number
  stop_id: number
  sequence: number
  route_name: string
  direction: string
  bus_id: number
  bus_code: string
  bus_name: string
  bus_color: string
  arrival_time_minutes: number
}

interface RouteGeometryRow {
  geometry: GeoJSON.LineString
  distance_meters: number
}

interface RouteStop {
  id: number
  name: string
  city_id: number
  location: GeoJSON.Point
  sequence: number
  arrival_time_minutes: number
}

interface TransferStop {
  origin_route_id: number
  dest_route_id: number
  transfer_stop_id: number
  origin_seq: number
  dest_seq: number
}

interface StopRow {
  id: number
  name: string
  city_id: number
  location: GeoJSON.Point
}

interface RouteDetail {
  id: number
  name: string
  direction: string
  bus_id: number
  bus_code: string
  bus_name: string
  bus_color: string
}

interface ScheduleRow {
  id: number
  day_type: string
  departure_time: string
  frequency_minutes: number
  route_name: string
  bus_code: string
  bus_name: string
  bus_color: string
}

export async function findNearbyStops(lng: number, lat: number, radiusMeters = 500): Promise<NearbyStop[]> {
  const { data, error } = await getSupabase().rpc('find_nearby_stops', {
    lng,
    lat,
    radius_meters: radiusMeters,
  })
  if (error) throw error
  return (data ?? []) as NearbyStop[]
}

export async function getRoutesThroughStops(stopIds: number[]): Promise<RouteThroughStop[]> {
  const { data, error } = await getSupabase().rpc('get_routes_through_stops', {
    stop_ids: stopIds,
  })
  if (error) throw error
  return (data ?? []) as RouteThroughStop[]
}

export async function getRouteGeometry(routeId: number): Promise<RouteGeometryRow | null> {
  const { data, error } = await getSupabase().rpc('get_route_geometry', {
    route_id: routeId,
  })
  if (error) throw error
  return (data && data[0]) ?? null
}

export async function getRouteStops(routeId: number): Promise<RouteStop[]> {
  const { data, error } = await getSupabase().rpc('get_route_stops', {
    route_id: routeId,
  })
  if (error) throw error
  return (data ?? []) as RouteStop[]
}

export async function getTransferStops(originRouteIds: number[], destRouteIds: number[]): Promise<TransferStop[]> {
  const { data, error } = await getSupabase().rpc('get_transfer_stops', {
    origin_route_ids: originRouteIds,
    dest_route_ids: destRouteIds,
  })
  if (error) throw error
  return (data ?? []) as TransferStop[]
}

export async function getStopById(stopId: number): Promise<StopRow | null> {
  const { data, error } = await getSupabase().rpc('get_stop_by_id', {
    stop_id: stopId,
  })
  if (error) throw error
  return (data && data[0]) ?? null
}

export async function getRouteDetails(routeId: number): Promise<RouteDetail | null> {
  const { data, error } = await getSupabase().rpc('get_route_details', {
    route_id: routeId,
  })
  if (error) throw error
  return (data && data[0]) ?? null
}

export async function getSchedulesByRoute(routeId: number, dayType: string): Promise<ScheduleRow[]> {
  const { data, error } = await getSupabase().rpc('get_schedules_by_route', {
    p_route_id: routeId,
    p_day_type: dayType,
  })
  if (error) throw error
  return (data ?? []) as ScheduleRow[]
}
