import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const search = request.nextUrl.searchParams.get('search')
    const category = request.nextUrl.searchParams.get('category')

    const docs = await db.knowledgeDoc.findMany({
      where: {
        AND: [
          search
            ? {
                OR: [
                  { title: { contains: search } },
                  { content: { contains: search } },
                  { category: { contains: search } },
                  { status: { contains: search } },
                ],
              }
            : {},
          category ? { category } : {},
        ],
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ success: true, data: docs })
  } catch (error) {
    console.error('[DOCUMENTS_GET]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch documents' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, content, category, source, status, size, chunks, isActive } = body

    if (!title || !content) {
      return NextResponse.json(
        { success: false, error: 'title and content are required' },
        { status: 400 }
      )
    }

    const doc = await db.knowledgeDoc.create({
      data: {
        title,
        content,
        category: category || 'general',
        source,
        status: status || 'active',
        size: size ?? 0,
        chunks: chunks ?? 0,
        isActive: isActive ?? true,
      },
    })

    return NextResponse.json({ success: true, data: doc }, { status: 201 })
  } catch (error) {
    console.error('[DOCUMENTS_POST]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create document' },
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

    const existing = await db.knowledgeDoc.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Document not found' },
        { status: 404 }
      )
    }

    const doc = await db.knowledgeDoc.update({
      where: { id },
      data,
    })

    return NextResponse.json({ success: true, data: doc })
  } catch (error) {
    console.error('[DOCUMENTS_PUT]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update document' },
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

    const existing = await db.knowledgeDoc.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Document not found' },
        { status: 404 }
      )
    }

    await db.knowledgeDoc.delete({ where: { id } })

    return NextResponse.json({ success: true, message: 'Document deleted' })
  } catch (error) {
    console.error('[DOCUMENTS_DELETE]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete document' },
      { status: 500 }
    )
  }
}
