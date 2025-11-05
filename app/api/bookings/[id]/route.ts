import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sendEmail } from '@/lib/email'
import { triggerWebhooks } from '@/lib/webhook'

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const booking = await prisma.booking.findUnique({
      where: { id: params.id },
      include: {
        service: true,
        client: {
          include: {
            calendarSettings: true
          }
        }
      }
    })

    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
    }

    return NextResponse.json(booking)
  } catch (error) {
    console.error('Error fetching booking:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json()
    const { status } = body

    const booking = await prisma.booking.findUnique({
      where: { id: params.id },
      include: {
        service: true,
        client: {
          include: {
            user: true,
            calendarSettings: true
          }
        }
      }
    })

    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
    }

    const updatedBooking = await prisma.booking.update({
      where: { id: params.id },
      data: { status },
      include: {
        service: true,
        client: true
      }
    })

    // Send notification email
    if (status === 'CANCELLED') {
      await sendEmail({
        to: booking.customerEmail,
        subject: `Reserva cancelada - ${booking.client.businessName}`,
        html: `<p>Hola ${booking.customerName},</p><p>Tu reserva ha sido cancelada.</p>`,
        clientId: booking.clientId
      })

      // Trigger webhooks
      await triggerWebhooks(booking.clientId, 'booking.cancelled', {
        booking: updatedBooking,
        customer: {
          name: booking.customerName,
          email: booking.customerEmail,
          phone: booking.customerPhone
        }
      })
    }

    return NextResponse.json(updatedBooking)
  } catch (error) {
    console.error('Error updating booking:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const booking = await prisma.booking.findUnique({
      where: { id: params.id },
      include: {
        client: true
      }
    })

    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
    }

    await prisma.booking.delete({
      where: { id: params.id }
    })

    // Trigger webhooks
    await triggerWebhooks(booking.clientId, 'booking.deleted', {
      bookingId: params.id,
      customer: {
        name: booking.customerName,
        email: booking.customerEmail
      }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting booking:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
