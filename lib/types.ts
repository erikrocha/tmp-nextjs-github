export interface City {
  id: number
  name: string
  slug: string
  bounds: GeoJSON.Polygon | null
}

export interface Bus {
  id: number
  code: string
  name: string
  color: string
  city_id: number
}

export interface Stop {
  id: number
  name: string
  location: GeoJSON.Point
  city_id: number
}

export interface Route {
  id: number
  name: string
  bus_id: number
  direction: 'outbound' | 'return'
  bus?: Bus
}

export interface RouteStop {
  id: number
  route_id: number
  stop_id: number
  sequence: number
  arrival_time_minutes: number | null
  stop?: Stop
}

export interface RouteGeometry {
  id: number
  route_id: number
  geometry: GeoJSON.LineString
  distance_meters: number | null
}

export interface Schedule {
  id: number
  route_id: number
  day_type: 'weekday' | 'saturday' | 'sunday'
  departure_time: string
  frequency_minutes: number | null
}

export interface SearchRequest {
  origin: { lat: number; lng: number }
  destination: { lat: number; lng: number }
}

export interface RouteSegment {
  type: 'walk' | 'bus'
  distance_meters: number
  duration_minutes: number
  bus?: Bus
  geometry: GeoJSON.LineString
  from_stop?: Stop
  to_stop?: Stop
  stops?: Stop[]
}

export interface RouteOption {
  segments: RouteSegment[]
  total_duration_minutes: number
  total_distance_meters: number
  transfers: number
}

export interface NearbyStopQuery {
  lat: string
  lng: string
  radius?: string
}

export interface ScheduleQuery {
  route_id: string
  day_type?: string
}
