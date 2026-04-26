import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const search = request.nextUrl.searchParams.get('search')

    const servers = await db.server.findMany({
      where: search
        ? {
            OR: [
              { name: { contains: search } },
              { host: { contains: search } },
              { status: { contains: search } },
            ],
          }
        : undefined,
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ success: true, data: servers })
  } catch (error) {
    console.error('[SERVERS_GET]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch servers' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, host, status, health, cpu, memory } = body

    if (!name || !host) {
      return NextResponse.json(
        { success: false, error: 'name and host are required' },
        { status: 400 }
      )
    }

    const server = await db.server.create({
      data: {
        name,
        host,
        status: status || 'online',
        health: health ?? 100,
        cpu: cpu ?? 0,
        memory: memory ?? 0,
      },
    })

    return NextResponse.json({ success: true, data: server }, { status: 201 })
  } catch (error) {
    console.error('[SERVERS_POST]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create server' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, ...data } = body

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'id is required' },
        { status: 400 }
      )
    }

    const existing = await db.server.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Server not found' },
        { status: 404 }
      )
    }

    const server = await db.server.update({
      where: { id },
      data,
    })

    return NextResponse.json({ success: true, data: server })
  } catch (error) {
    console.error('[SERVERS_PUT]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update server' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const id = request.nextUrl.searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'id query parameter is required' },
        { status: 400 }
      )
    }

    const existing = await db.server.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Server not found' },
        { status: 404 }
      )
    }

    await db.server.delete({ where: { id } })

    return NextResponse.json({ success: true, message: 'Server deleted' })
  } catch (error) {
    console.error('[SERVERS_DELETE]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete server' },
      { status: 500 }
    )
  }
}
