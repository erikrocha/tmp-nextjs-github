import {
  getRouteDetails,
  getRouteStops,
  getRouteGeometry,
  getSchedulesByRoute,
} from '@/lib/db'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const routeId = parseInt(id, 10)

    if (isNaN(routeId)) {
      return Response.json({ error: 'Invalid route ID' }, { status: 400 })
    }

    const route = await getRouteDetails(routeId)
    if (!route) {
      return Response.json({ error: 'Route not found' }, { status: 404 })
    }

    const [stops, geometry, schedules] = await Promise.all([
      getRouteStops(routeId),
      getRouteGeometry(routeId),
      getSchedulesByRoute(routeId, 'weekday'),
    ])

    return Response.json({
      route: {
        id: route.id,
        name: route.name,
        direction: route.direction,
        bus: {
          id: route.bus_id,
          code: route.bus_code,
          name: route.bus_name,
          color: route.bus_color,
        },
      },
      stops,
      geometry,
      schedules,
    })
  } catch (error) {
    console.error('Route detail error:', error)
    return Response.json({ error: 'Internal server error' }, { status: 500 })
  }
}
