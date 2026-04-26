import crypto from 'crypto'

/**
 * Hash a password using SHA-256.
 * This is a simplified approach for demo purposes.
 * In production, use bcrypt or argon2.
 */
export function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex')
}

/**
 * Verify a password against a stored hash.
 */
export function verifyPassword(password: string, hashedPassword: string): boolean {
  return hashPassword(password) === hashedPassword
}

/**
 * Remove password field from user object for safe response.
 */
export function sanitizeUser(user: Record<string, unknown>) {
  const { password, ...userWithoutPassword } = user
  return userWithoutPassword
}
