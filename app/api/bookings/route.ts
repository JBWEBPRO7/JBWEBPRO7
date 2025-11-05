import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sendEmail, getBookingConfirmationEmail, getBookingNotificationEmail } from '@/lib/email'
import { triggerWebhooks } from '@/lib/webhook'
import { isTimeSlotAvailable } from '@/lib/utils'

// GET - List bookings (with optional client filter)
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const clientSlug = searchParams.get('clientSlug')
    const apiKey = req.headers.get('x-api-key')

    let clientId: string | undefined

    // Authenticate with API key if provided
    if (apiKey) {
      const apiKeyRecord = await prisma.apiKey.findUnique({
        where: { key: apiKey, isActive: true },
        include: { client: true }
      })

      if (!apiKeyRecord) {
        return NextResponse.json({ error: 'Invalid API key' }, { status: 401 })
      }

      clientId = apiKeyRecord.clientId

      // Update last used
      await prisma.apiKey.update({
        where: { id: apiKeyRecord.id },
        data: { lastUsedAt: new Date() }
      })
    }

    // If clientSlug provided, get that client's bookings
    if (clientSlug) {
      const client = await prisma.client.findUnique({
        where: { slug: clientSlug }
      })

      if (!client) {
        return NextResponse.json({ error: 'Client not found' }, { status: 404 })
      }

      clientId = client.id
    }

    const where: any = {}
    if (clientId) {
      where.clientId = clientId
    }

    const bookings = await prisma.booking.findMany({
      where,
      include: {
        service: true,
        client: {
          select: {
            businessName: true,
            slug: true
          }
        }
      },
      orderBy: {
        startTime: 'asc'
      }
    })

    return NextResponse.json(bookings)
  } catch (error) {
    console.error('Error fetching bookings:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST - Create a new booking
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      clientSlug,
      serviceId,
      customerName,
      customerEmail,
      customerPhone,
      notes,
      startTime,
      metadata
    } = body

    // Validate required fields
    if (!clientSlug || !serviceId || !customerName || !customerEmail || !startTime) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Get client
    const client = await prisma.client.findUnique({
      where: { slug: clientSlug },
      include: {
        calendarSettings: true,
        user: true
      }
    })

    if (!client || !client.isActive) {
      return NextResponse.json({ error: 'Client not found or inactive' }, { status: 404 })
    }

    // Get service
    const service = await prisma.service.findUnique({
      where: { id: serviceId }
    })

    if (!service || !service.isActive) {
      return NextResponse.json({ error: 'Service not found or inactive' }, { status: 404 })
    }

    // Calculate end time
    const start = new Date(startTime)
    const end = new Date(start.getTime() + service.duration * 60000)

    // Check for existing bookings in this time slot
    const existingBookings = await prisma.booking.findMany({
      where: {
        clientId: client.id,
        status: { in: ['PENDING', 'CONFIRMED'] },
        OR: [
          {
            AND: [
              { startTime: { lte: start } },
              { endTime: { gt: start } }
            ]
          },
          {
            AND: [
              { startTime: { lt: end } },
              { endTime: { gte: end } }
            ]
          },
          {
            AND: [
              { startTime: { gte: start } },
              { endTime: { lte: end } }
            ]
          }
        ]
      }
    })

    if (existingBookings.length > 0 && !client.calendarSettings?.allowMultipleBookings) {
      return NextResponse.json(
        { error: 'Time slot not available' },
        { status: 409 }
      )
    }

    // Create booking
    const status = client.calendarSettings?.requireApproval ? 'PENDING' : 'CONFIRMED'

    const booking = await prisma.booking.create({
      data: {
        clientId: client.id,
        serviceId,
        customerName,
        customerEmail,
        customerPhone,
        notes,
        startTime: start,
        endTime: end,
        status,
        metadata,
        createdBy: req.headers.get('x-api-key') ? 'api' : 'web'
      },
      include: {
        service: true,
        client: true
      }
    })

    // Send confirmation email to customer
    await sendEmail({
      to: customerEmail,
      subject: `Confirmación de reserva - ${client.businessName}`,
      html: getBookingConfirmationEmail(booking, client, service),
      clientId: client.id
    })

    // Send notification email to client
    await sendEmail({
      to: client.user.email,
      subject: `Nueva reserva - ${customerName}`,
      html: getBookingNotificationEmail(booking, client, service),
      clientId: client.id
    })

    // Trigger webhooks
    await triggerWebhooks(client.id, 'booking.created', {
      booking,
      customer: {
        name: customerName,
        email: customerEmail,
        phone: customerPhone
      },
      service
    })

    return NextResponse.json(booking)
  } catch (error) {
    console.error('Error creating booking:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
