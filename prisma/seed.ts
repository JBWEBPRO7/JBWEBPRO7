import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting seed...')

  // Create admin user
  const adminPassword = await bcrypt.hash(
    process.env.DEFAULT_ADMIN_PASSWORD || 'admin123',
    10
  )

  const admin = await prisma.user.upsert({
    where: { email: process.env.DEFAULT_ADMIN_EMAIL || 'admin@example.com' },
    update: {},
    create: {
      email: process.env.DEFAULT_ADMIN_EMAIL || 'admin@example.com',
      password: adminPassword,
      name: 'Administrador',
      role: 'ADMIN'
    }
  })

  console.log('✅ Admin user created:', admin.email)

  // Create a demo client
  const demoPassword = await bcrypt.hash('demo123', 10)

  const demoClient = await prisma.client.upsert({
    where: { slug: 'demo-clinic' },
    update: {},
    create: {
      businessName: 'Clínica Demo',
      slug: 'demo-clinic',
      description: 'Clínica de ejemplo para demostración',
      timezone: 'America/Mexico_City',
      user: {
        create: {
          email: 'demo@example.com',
          password: demoPassword,
          name: 'Usuario Demo',
          role: 'CLIENT'
        }
      },
      calendarSettings: {
        create: {
          allowMultipleBookings: false,
          requireApproval: false,
          minBookingNotice: 60,
          maxBookingNotice: 43200,
          slotDuration: 30,
          bufferTime: 10,
          primaryColor: '#0ea5e9',
          successMessage: '¡Reserva confirmada! Recibirás un correo de confirmación.',
          cancellationMessage: 'Tu reserva ha sido cancelada.'
        }
      },
      workingHours: {
        create: [
          { dayOfWeek: 'MONDAY', startTime: '09:00', endTime: '18:00', isEnabled: true },
          { dayOfWeek: 'TUESDAY', startTime: '09:00', endTime: '18:00', isEnabled: true },
          { dayOfWeek: 'WEDNESDAY', startTime: '09:00', endTime: '18:00', isEnabled: true },
          { dayOfWeek: 'THURSDAY', startTime: '09:00', endTime: '18:00', isEnabled: true },
          { dayOfWeek: 'FRIDAY', startTime: '09:00', endTime: '18:00', isEnabled: true },
          { dayOfWeek: 'SATURDAY', startTime: '09:00', endTime: '14:00', isEnabled: true },
          { dayOfWeek: 'SUNDAY', startTime: '09:00', endTime: '14:00', isEnabled: false }
        ]
      },
      services: {
        create: [
          {
            name: 'Consulta General',
            description: 'Consulta médica general con revisión completa',
            duration: 30,
            price: 500,
            color: '#0ea5e9'
          },
          {
            name: 'Consulta Especializada',
            description: 'Consulta con especialista',
            duration: 45,
            price: 800,
            color: '#8b5cf6'
          },
          {
            name: 'Seguimiento',
            description: 'Consulta de seguimiento',
            duration: 20,
            price: 300,
            color: '#10b981'
          }
        ]
      }
    }
  })

  console.log('✅ Demo client created:', demoClient.slug)

  // Create an API key for the demo client
  const apiKey = await prisma.apiKey.create({
    data: {
      clientId: demoClient.id,
      name: 'Default API Key',
      key: 'cal_demo_' + Math.random().toString(36).substring(2, 15)
    }
  })

  console.log('✅ API Key created:', apiKey.key)

  // Create a demo webhook
  await prisma.webhook.create({
    data: {
      clientId: demoClient.id,
      name: 'Telegram Notification',
      url: 'https://api.telegram.org/botYOUR_BOT_TOKEN/sendMessage',
      events: ['booking.created', 'booking.cancelled'],
      headers: {
        'Content-Type': 'application/json'
      }
    }
  })

  console.log('✅ Demo webhook created')

  console.log('\n🎉 Seed completed successfully!')
  console.log('\n📝 Credentials:')
  console.log('Admin:', admin.email, '/ admin123')
  console.log('Demo Client:', 'demo@example.com / demo123')
  console.log('Demo Calendar URL: http://localhost:3000/calendar/demo-clinic')
  console.log('API Key:', apiKey.key)
}

main()
  .catch((e) => {
    console.error('Error during seed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
