import { db } from '@/lib/db'
import { hashPassword, sanitizeUser } from '@/lib/auth'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, email, password } = body

    // Validate required fields
    if (!name || !email || !password) {
      return NextResponse.json(
        { success: false, error: 'Name, email, and password are required' },
        { status: 400 }
      )
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, error: 'Invalid email format' },
        { status: 400 }
      )
    }

    // Validate password length
    if (password.length < 6) {
      return NextResponse.json(
        { success: false, error: 'Password must be at least 6 characters' },
        { status: 400 }
      )
    }

    // Check if email already exists
    const existing = await db.adminUser.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'Email already exists' },
        { status: 409 }
      )
    }

    // Hash the password
    const hashedPassword = hashPassword(password)

    // Create the user
    const user = await db.adminUser.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: 'user',
        status: 'active',
        joined: new Date().toISOString().split('T')[0],
        lastLogin: new Date().toISOString().split('T')[0],
      },
    })

    // Return user data without password
    return NextResponse.json(
      {
        success: true,
        data: sanitizeUser(user),
        message: 'Registration successful',
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('[AUTH_REGISTER]', error)
    return NextResponse.json(
      { success: false, error: 'Registration failed' },
      { status: 500 }
    )
  }
}
