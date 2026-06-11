import { type NextRequest } from 'next/server'
import { findNearbyStops } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl
    const lat = parseFloat(searchParams.get('lat') ?? '')
    const lng = parseFloat(searchParams.get('lng') ?? '')
    const radius = parseInt(searchParams.get('radius') ?? '500', 10)

    if (isNaN(lat) || isNaN(lng)) {
      return Response.json({ error: 'lat and lng query parameters are required' }, { status: 400 })
    }

    const stops = await findNearbyStops(lng, lat, radius)

    return Response.json({
      stops: stops.map(s => ({
        ...s,
        distance: Math.round(s.distance),
      })),
    })
  } catch (error) {
    console.error('Nearby stops error:', error)
    return Response.json({ error: 'Internal server error' }, { status: 500 })
  }
}
