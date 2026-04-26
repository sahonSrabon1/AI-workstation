import { NextRequest, NextResponse } from 'next/server'

/**
 * GET /api/auth/me
 *
 * Returns the current authenticated user.
 * For this demo, there is no session/JWT mechanism.
 * In a production app, this would read from a session cookie or
 * verify a JWT token to identify the current user.
 */
export async function GET(_request: NextRequest) {
  try {
    // No session/JWT mechanism in this demo
    // In production, you would:
    // 1. Read session cookie or Authorization header
    // 2. Verify the token/session
    // 3. Look up the user from the database
    // 4. Return user data without password

    return NextResponse.json({
      success: false,
      error: 'Not authenticated',
      message:
        'No active session. This is a demo endpoint — implement JWT or session-based authentication for production use.',
    }, { status: 401 })
  } catch (error) {
    console.error('[AUTH_ME]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch current user' },
      { status: 500 }
    )
  }
}
