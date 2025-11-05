import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const clients = await prisma.client.findMany({
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            isActive: true,
          }
        },
        _count: {
          select: {
            bookings: true,
            services: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(clients)
  } catch (error) {
    console.error('Error fetching clients:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { email, password, name, businessName, slug, timezone } = body

    // Validate required fields
    if (!email || !password || !name || !businessName || !slug) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check if email or slug already exists
    const existingUser = await prisma.user.findUnique({ where: { email } })
    if (existingUser) {
      return NextResponse.json(
        { error: 'Email already exists' },
        { status: 400 }
      )
    }

    const existingClient = await prisma.client.findUnique({ where: { slug } })
    if (existingClient) {
      return NextResponse.json(
        { error: 'Slug already exists' },
        { status: 400 }
      )
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Create user and client
    const client = await prisma.client.create({
      data: {
        businessName,
        slug,
        timezone: timezone || 'UTC',
        user: {
          create: {
            email,
            password: hashedPassword,
            name,
            role: 'CLIENT'
          }
        },
        calendarSettings: {
          create: {
            allowMultipleBookings: true,
            requireApproval: false,
            minBookingNotice: 60,
            maxBookingNotice: 43200,
            slotDuration: 30,
            bufferTime: 0
          }
        },
        workingHours: {
          create: [
            { dayOfWeek: 'MONDAY', startTime: '09:00', endTime: '17:00', isEnabled: true },
            { dayOfWeek: 'TUESDAY', startTime: '09:00', endTime: '17:00', isEnabled: true },
            { dayOfWeek: 'WEDNESDAY', startTime: '09:00', endTime: '17:00', isEnabled: true },
            { dayOfWeek: 'THURSDAY', startTime: '09:00', endTime: '17:00', isEnabled: true },
            { dayOfWeek: 'FRIDAY', startTime: '09:00', endTime: '17:00', isEnabled: true },
            { dayOfWeek: 'SATURDAY', startTime: '09:00', endTime: '13:00', isEnabled: false },
            { dayOfWeek: 'SUNDAY', startTime: '09:00', endTime: '13:00', isEnabled: false },
          ]
        }
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
          }
        }
      }
    })

    return NextResponse.json(client)
  } catch (error) {
    console.error('Error creating client:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
