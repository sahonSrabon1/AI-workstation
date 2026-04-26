import { db } from '@/lib/db'
import { verifyPassword, sanitizeUser } from '@/lib/auth'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = body

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: 'Email and password are required' },
        { status: 400 }
      )
    }

    // Find user by email
    const user = await db.adminUser.findUnique({ where: { email } })

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // Verify password
    const isValid = verifyPassword(password, user.password)

    if (!isValid) {
      return NextResponse.json(
        { success: false, error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // Check if user is active
    if (user.status === 'suspended') {
      return NextResponse.json(
        { success: false, error: 'Account is suspended' },
        { status: 403 }
      )
    }

    // Update last login timestamp
    await db.adminUser.update({
      where: { id: user.id },
      data: { lastLogin: new Date().toISOString().split('T')[0] },
    })

    // Return user data without password
    return NextResponse.json({
      success: true,
      data: sanitizeUser(user),
      message: 'Login successful',
    })
  } catch (error) {
    console.error('[AUTH_LOGIN]', error)
    return NextResponse.json(
      { success: false, error: 'Login failed' },
      { status: 500 }
    )
  }
}
