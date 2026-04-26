import crypto from 'crypto'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex')
}

async function main() {
  console.log('🌱 Seeding authentication users...')

  // Seed admin user
  const adminPassword = hashPassword('admin123')
  const admin = await prisma.adminUser.upsert({
    where: { email: 'admin@aiworkstation.com' },
    update: {
      name: 'Alice Johnson',
      password: adminPassword,
      role: 'admin',
      status: 'active',
    },
    create: {
      name: 'Alice Johnson',
      email: 'admin@aiworkstation.com',
      password: adminPassword,
      role: 'admin',
      status: 'active',
      joined: '2024-01-15',
      lastLogin: new Date().toISOString().split('T')[0],
    },
  })
  console.log(`✅ Admin user seeded: ${admin.email} (role: ${admin.role})`)

  // Seed regular user
  const userPassword = hashPassword('user123')
  const user = await prisma.adminUser.upsert({
    where: { email: 'user@aiworkstation.com' },
    update: {
      name: 'Bob Smith',
      password: userPassword,
      role: 'user',
      status: 'active',
    },
    create: {
      name: 'Bob Smith',
      email: 'user@aiworkstation.com',
      password: userPassword,
      role: 'user',
      status: 'active',
      joined: '2024-03-10',
      lastLogin: new Date().toISOString().split('T')[0],
    },
  })
  console.log(`✅ Regular user seeded: ${user.email} (role: ${user.role})`)

  console.log('🎉 Auth seeding complete!')
  console.log('')
  console.log('Login credentials:')
  console.log('  Admin: admin@aiworkstation.com / admin123')
  console.log('  User:  user@aiworkstation.com / user123')
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
