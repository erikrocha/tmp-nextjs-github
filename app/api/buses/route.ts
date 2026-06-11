import { getAllBuses } from '@/lib/db'

export async function GET() {
  try {
    const buses = await getAllBuses()
    return Response.json({ buses })
  } catch (error) {
    console.error('Buses list error:', error)
    return Response.json({ error: 'Internal server error' }, { status: 500 })
  }
}
