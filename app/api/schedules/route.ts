import { type NextRequest } from 'next/server'
import { getSchedulesByRoute } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl
    const routeId = parseInt(searchParams.get('route_id') ?? '', 10)
    const dayType = searchParams.get('day_type') ?? 'weekday'

    if (isNaN(routeId)) {
      return Response.json({ error: 'route_id query parameter is required' }, { status: 400 })
    }

    if (!['weekday', 'saturday', 'sunday'].includes(dayType)) {
      return Response.json({ error: 'day_type must be weekday, saturday, or sunday' }, { status: 400 })
    }

    const schedules = await getSchedulesByRoute(routeId, dayType)

    return Response.json({
      route_id: routeId,
      day_type: dayType,
      schedules: schedules.map(s => ({
        id: s.id,
        departure_time: s.departure_time,
        frequency_minutes: s.frequency_minutes,
      })),
      route: schedules[0]
        ? {
            name: schedules[0].route_name,
            bus_code: schedules[0].bus_code,
            bus_name: schedules[0].bus_name,
            color: schedules[0].bus_color,
          }
        : null,
    })
  } catch (error) {
    console.error('Schedules error:', error)
    return Response.json({ error: 'Internal server error' }, { status: 500 })
  }
}
