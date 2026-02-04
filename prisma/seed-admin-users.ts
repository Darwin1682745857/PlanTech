import { PrismaClient } from '@prisma/client'
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function seedAdminUsers() {
  console.log('🌱 Seeding admin users...')

  try {
    // Hash passwords
    const managerPassword = await bcrypt.hash('manager123', 10)
    const adminPassword = await bcrypt.hash('admin123', 10)
    const superAdminPassword = await bcrypt.hash('superadmin123', 10)

    // Clear existing admin users (optional - remove if you want to keep existing)
    await prisma.admin_users.deleteMany({})
    console.log('✅ Cleared existing admin users')

    // Create admin users
    const adminUsers = await prisma.admin_users.createMany({
      data: [
        {
          email: 'manager@cambodiatrails.com',
          passwordHash: managerPassword,
          name: 'Manager User',
          role: 'admin',
          isActive: true,
          lastLogin: null,
        },
        {
          email: 'admin@cambodiatrails.com',
          passwordHash: adminPassword,
          name: 'Admin User',
          role: 'admin',
          isActive: true,
          lastLogin: new Date('2025-10-17'),
        },
        {
          email: 'superadmin@cambodiatrails.com',
          passwordHash: superAdminPassword,
          name: 'Super Admin',
          role: 'super_admin',
          isActive: true,
          lastLogin: null,
        },
        {
          email: 'test@cambodiatrails.com',
          passwordHash: await bcrypt.hash('test123', 10),
          name: 'Test User',
          role: 'admin',
          isActive: false,
        },
      ],
    })

    console.log(`✅ Created ${adminUsers.count} admin users`)

    // Fetch and display all admin users
    const allAdminUsers = await prisma.admin_users.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
      },
    })

    console.log('\n📋 Admin Users:')
    console.table(allAdminUsers)

    console.log('\n🔐 Login Credentials:')
    console.log('Manager: manager@cambodiatrails.com / manager123')
    console.log('Admin: admin@cambodiatrails.com / admin123')
    console.log('Super Admin: superadmin@cambodiatrails.com / superadmin123')
    console.log('Test (Inactive): test@cambodiatrails.com / test123')
  } catch (error) {
    console.error('❌ Error seeding admin users:', error)
    throw error
  }
}

seedAdminUsers()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
