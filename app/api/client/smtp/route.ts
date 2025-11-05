import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user.clientId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const smtpSettings = await prisma.smtpSettings.findUnique({
      where: {
        clientId: session.user.clientId
      }
    })

    // Don't return the password
    if (smtpSettings) {
      const { password, ...rest } = smtpSettings
      return NextResponse.json(rest)
    }

    return NextResponse.json(null)
  } catch (error) {
    console.error('Error fetching SMTP settings:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user.clientId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { host, port, secure, username, password, fromEmail, fromName } = body

    if (!host || !port || !username || !password || !fromEmail || !fromName) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const smtpSettings = await prisma.smtpSettings.upsert({
      where: {
        clientId: session.user.clientId
      },
      create: {
        clientId: session.user.clientId,
        host,
        port,
        secure,
        username,
        password,
        fromEmail,
        fromName
      },
      update: {
        host,
        port,
        secure,
        username,
        password,
        fromEmail,
        fromName
      }
    })

    // Don't return the password
    const { password: _, ...rest } = smtpSettings

    return NextResponse.json(rest)
  } catch (error) {
    console.error('Error saving SMTP settings:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
