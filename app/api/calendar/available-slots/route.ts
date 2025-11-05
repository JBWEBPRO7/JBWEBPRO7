import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { generateTimeSlots } from '@/lib/utils'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const clientSlug = searchParams.get('clientSlug')
    const serviceId = searchParams.get('serviceId')
    const date = searchParams.get('date') // YYYY-MM-DD

    if (!clientSlug || !serviceId || !date) {
      return NextResponse.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      )
    }

    // Get client with settings
    const client = await prisma.client.findUnique({
      where: { slug: clientSlug },
      include: {
        calendarSettings: true,
        workingHours: true
      }
    })

    if (!client || !client.isActive) {
      return NextResponse.json({ error: 'Client not found' }, { status: 404 })
    }

    // Get service
    const service = await prisma.service.findUnique({
      where: { id: serviceId }
    })

    if (!service || !service.isActive) {
      return NextResponse.json({ error: 'Service not found' }, { status: 404 })
    }

    // Get day of week
    const requestedDate = new Date(date + 'T00:00:00')
    const dayOfWeek = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'][
      requestedDate.getDay()
    ] as any

    // Get working hours for this day
    const workingHour = client.workingHours.find(
      (wh) => wh.dayOfWeek === dayOfWeek && wh.isEnabled
    )

    if (!workingHour) {
      return NextResponse.json({ slots: [] })
    }

    // Get existing bookings for this day
    const startOfDay = new Date(requestedDate)
    startOfDay.setHours(0, 0, 0, 0)

    const endOfDay = new Date(requestedDate)
    endOfDay.setHours(23, 59, 59, 999)

    const existingBookings = await prisma.booking.findMany({
      where: {
        clientId: client.id,
        status: { in: ['PENDING', 'CONFIRMED'] },
        startTime: {
          gte: startOfDay,
          lte: endOfDay
        }
      },
      select: {
        startTime: true,
        endTime: true
      }
    })

    // Generate available slots
    const slots = generateTimeSlots(
      {
        startTime: workingHour.startTime,
        endTime: workingHour.endTime
      },
      client.calendarSettings?.slotDuration || 30,
      existingBookings,
      requestedDate
    )

    return NextResponse.json({ slots })
  } catch (error) {
    console.error('Error fetching available slots:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
