import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const search = request.nextUrl.searchParams.get('search')

    const providers = await db.provider.findMany({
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

    return NextResponse.json({ success: true, data: providers })
  } catch (error) {
    console.error('[PROVIDERS_GET]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch providers' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, type, status, models, apiKey } = body

    if (!name) {
      return NextResponse.json(
        { success: false, error: 'name is required' },
        { status: 400 }
      )
    }

    const provider = await db.provider.create({
      data: {
        name,
        type: type || 'LLM Provider',
        status: status || 'connected',
        models: models ?? 0,
        apiKey,
      },
    })

    return NextResponse.json({ success: true, data: provider }, { status: 201 })
  } catch (error) {
    console.error('[PROVIDERS_POST]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create provider' },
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

    const existing = await db.provider.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Provider not found' },
        { status: 404 }
      )
    }

    const provider = await db.provider.update({
      where: { id },
      data,
    })

    return NextResponse.json({ success: true, data: provider })
  } catch (error) {
    console.error('[PROVIDERS_PUT]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update provider' },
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

    const existing = await db.provider.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Provider not found' },
        { status: 404 }
      )
    }

    await db.provider.delete({ where: { id } })

    return NextResponse.json({ success: true, message: 'Provider deleted' })
  } catch (error) {
    console.error('[PROVIDERS_DELETE]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete provider' },
      { status: 500 }
    )
  }
}
