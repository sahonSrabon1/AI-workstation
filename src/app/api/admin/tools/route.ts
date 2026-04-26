import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const search = request.nextUrl.searchParams.get('search')

    const tools = await db.tool.findMany({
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

    return NextResponse.json({ success: true, data: tools })
  } catch (error) {
    console.error('[TOOLS_GET]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch tools' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, type, status, description, version } = body

    if (!name) {
      return NextResponse.json(
        { success: false, error: 'name is required' },
        { status: 400 }
      )
    }

    const tool = await db.tool.create({
      data: {
        name,
        type: type || 'utility',
        status: status || 'active',
        description,
        version: version || '1.0',
      },
    })

    return NextResponse.json({ success: true, data: tool }, { status: 201 })
  } catch (error) {
    console.error('[TOOLS_POST]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create tool' },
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

    const existing = await db.tool.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Tool not found' },
        { status: 404 }
      )
    }

    const tool = await db.tool.update({
      where: { id },
      data,
    })

    return NextResponse.json({ success: true, data: tool })
  } catch (error) {
    console.error('[TOOLS_PUT]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update tool' },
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

    const existing = await db.tool.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Tool not found' },
        { status: 404 }
      )
    }

    await db.tool.delete({ where: { id } })

    return NextResponse.json({ success: true, message: 'Tool deleted' })
  } catch (error) {
    console.error('[TOOLS_DELETE]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete tool' },
      { status: 500 }
    )
  }
}
