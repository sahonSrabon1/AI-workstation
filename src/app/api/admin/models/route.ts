import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const search = request.nextUrl.searchParams.get('search')

    const models = await db.aIModel.findMany({
      where: search
        ? {
            OR: [
              { name: { contains: search } },
              { provider: { contains: search } },
              { status: { contains: search } },
            ],
          }
        : undefined,
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ success: true, data: models })
  } catch (error) {
    console.error('[MODELS_GET]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch models' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, provider, version, status, description, lastUpdated } = body

    if (!name || !provider || !version) {
      return NextResponse.json(
        { success: false, error: 'name, provider, and version are required' },
        { status: 400 }
      )
    }

    const model = await db.aIModel.create({
      data: {
        name,
        provider,
        version,
        status: status || 'active',
        description,
        lastUpdated: lastUpdated || new Date().toISOString().split('T')[0],
      },
    })

    return NextResponse.json({ success: true, data: model }, { status: 201 })
  } catch (error) {
    console.error('[MODELS_POST]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create model' },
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

    const existing = await db.aIModel.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Model not found' },
        { status: 404 }
      )
    }

    const model = await db.aIModel.update({
      where: { id },
      data,
    })

    return NextResponse.json({ success: true, data: model })
  } catch (error) {
    console.error('[MODELS_PUT]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update model' },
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

    const existing = await db.aIModel.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Model not found' },
        { status: 404 }
      )
    }

    await db.aIModel.delete({ where: { id } })

    return NextResponse.json({ success: true, message: 'Model deleted' })
  } catch (error) {
    console.error('[MODELS_DELETE]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete model' },
      { status: 500 }
    )
  }
}
