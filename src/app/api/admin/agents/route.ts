import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const search = request.nextUrl.searchParams.get('search')

    const agents = await db.agent.findMany({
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

    return NextResponse.json({ success: true, data: agents })
  } catch (error) {
    console.error('[AGENTS_GET]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch agents' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, type, status, description, model } = body

    if (!name) {
      return NextResponse.json(
        { success: false, error: 'name is required' },
        { status: 400 }
      )
    }

    const agent = await db.agent.create({
      data: {
        name,
        type: type || 'assistant',
        status: status || 'active',
        description,
        model,
      },
    })

    return NextResponse.json({ success: true, data: agent }, { status: 201 })
  } catch (error) {
    console.error('[AGENTS_POST]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create agent' },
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

    const existing = await db.agent.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Agent not found' },
        { status: 404 }
      )
    }

    const agent = await db.agent.update({
      where: { id },
      data,
    })

    return NextResponse.json({ success: true, data: agent })
  } catch (error) {
    console.error('[AGENTS_PUT]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update agent' },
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

    const existing = await db.agent.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Agent not found' },
        { status: 404 }
      )
    }

    await db.agent.delete({ where: { id } })

    return NextResponse.json({ success: true, message: 'Agent deleted' })
  } catch (error) {
    console.error('[AGENTS_DELETE]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete agent' },
      { status: 500 }
    )
  }
}
