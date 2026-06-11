import { getBusWithRoutes } from '@/lib/db'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const busId = parseInt(id, 10)

    if (isNaN(busId)) {
      return Response.json({ error: 'Invalid bus ID' }, { status: 400 })
    }

    const result = await getBusWithRoutes(busId)
    if (!result) {
      return Response.json({ error: 'Bus not found' }, { status: 404 })
    }

    return Response.json(result)
  } catch (error) {
    console.error('Bus detail error:', error)
    return Response.json({ error: 'Internal server error' }, { status: 500 })
  }
}
