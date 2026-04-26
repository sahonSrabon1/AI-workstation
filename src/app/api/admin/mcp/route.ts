import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const search = request.nextUrl.searchParams.get('search')

    const configs = await db.mCPConfig.findMany({
      where: search
        ? {
            OR: [
              { name: { contains: search } },
              { type: { contains: search } },
              { status: { contains: search } },
            ],
          }
        : undefined,
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ success: true, data: configs })
  } catch (error) {
    console.error('[MCP_GET]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch MCP configs' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, type, status, description, endpoint } = body

    if (!name) {
      return NextResponse.json(
        { success: false, error: 'name is required' },
        { status: 400 }
      )
    }

    const config = await db.mCPConfig.create({
      data: {
        name,
        type: type || 'context',
        status: status || 'active',
        description,
        endpoint,
      },
    })

    return NextResponse.json({ success: true, data: config }, { status: 201 })
  } catch (error) {
    console.error('[MCP_POST]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create MCP config' },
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

    const existing = await db.mCPConfig.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'MCP config not found' },
        { status: 404 }
      )
    }

    const config = await db.mCPConfig.update({
      where: { id },
      data,
    })

    return NextResponse.json({ success: true, data: config })
  } catch (error) {
    console.error('[MCP_PUT]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update MCP config' },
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

    const existing = await db.mCPConfig.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'MCP config not found' },
        { status: 404 }
      )
    }

    await db.mCPConfig.delete({ where: { id } })

    return NextResponse.json({ success: true, message: 'MCP config deleted' })
  } catch (error) {
    console.error('[MCP_DELETE]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete MCP config' },
      { status: 500 }
    )
  }
}
