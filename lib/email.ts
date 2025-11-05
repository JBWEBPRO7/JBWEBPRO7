import nodemailer from 'nodemailer'
import { prisma } from './prisma'

interface EmailOptions {
  to: string
  subject: string
  html: string
  clientId?: string
}

export async function sendEmail({ to, subject, html, clientId }: EmailOptions) {
  try {
    let smtpSettings = null

    // Try to get client-specific SMTP settings
    if (clientId) {
      smtpSettings = await prisma.smtpSettings.findUnique({
        where: { clientId, isActive: true }
      })
    }

    // Fall back to default SMTP settings
    const config = smtpSettings
      ? {
          host: smtpSettings.host,
          port: smtpSettings.port,
          secure: smtpSettings.secure,
          auth: {
            user: smtpSettings.username,
            pass: smtpSettings.password
          }
        }
      : {
          host: process.env.SMTP_HOST || 'smtp.gmail.com',
          port: parseInt(process.env.SMTP_PORT || '587'),
          secure: process.env.SMTP_SECURE === 'true',
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASSWORD
          }
        }

    const transporter = nodemailer.createTransport(config)

    const fromEmail = smtpSettings
      ? `${smtpSettings.fromName} <${smtpSettings.fromEmail}>`
      : process.env.SMTP_FROM || 'noreply@example.com'

    await transporter.sendMail({
      from: fromEmail,
      to,
      subject,
      html
    })

    return { success: true }
  } catch (error) {
    console.error('Error sending email:', error)
    return { success: false, error }
  }
}

export function getBookingConfirmationEmail(booking: any, client: any, service: any) {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: ${client.calendarSettings?.primaryColor || '#0ea5e9'}; color: white; padding: 20px; text-align: center; }
          .content { background-color: #f9f9f9; padding: 20px; }
          .details { background-color: white; padding: 15px; margin: 10px 0; border-radius: 5px; }
          .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #666; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Confirmación de Reserva</h1>
          </div>
          <div class="content">
            <p>Hola ${booking.customerName},</p>
            <p>Tu reserva ha sido confirmada con <strong>${client.businessName}</strong>.</p>

            <div class="details">
              <h3>Detalles de la reserva:</h3>
              <p><strong>Servicio:</strong> ${service.name}</p>
              <p><strong>Fecha:</strong> ${new Date(booking.startTime).toLocaleDateString('es-ES')}</p>
              <p><strong>Hora:</strong> ${new Date(booking.startTime).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}</p>
              <p><strong>Duración:</strong> ${service.duration} minutos</p>
              ${booking.notes ? `<p><strong>Notas:</strong> ${booking.notes}</p>` : ''}
            </div>

            <p>Si necesitas cancelar o modificar tu reserva, por favor contacta directamente con nosotros.</p>
          </div>
          <div class="footer">
            <p>${client.businessName}</p>
            ${client.description ? `<p>${client.description}</p>` : ''}
          </div>
        </div>
      </body>
    </html>
  `
}

export function getBookingNotificationEmail(booking: any, client: any, service: any) {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #0ea5e9; color: white; padding: 20px; text-align: center; }
          .content { background-color: #f9f9f9; padding: 20px; }
          .details { background-color: white; padding: 15px; margin: 10px 0; border-radius: 5px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Nueva Reserva</h1>
          </div>
          <div class="content">
            <p>Has recibido una nueva reserva:</p>

            <div class="details">
              <h3>Información del cliente:</h3>
              <p><strong>Nombre:</strong> ${booking.customerName}</p>
              <p><strong>Email:</strong> ${booking.customerEmail}</p>
              ${booking.customerPhone ? `<p><strong>Teléfono:</strong> ${booking.customerPhone}</p>` : ''}

              <h3>Detalles de la reserva:</h3>
              <p><strong>Servicio:</strong> ${service.name}</p>
              <p><strong>Fecha:</strong> ${new Date(booking.startTime).toLocaleDateString('es-ES')}</p>
              <p><strong>Hora:</strong> ${new Date(booking.startTime).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}</p>
              <p><strong>Duración:</strong> ${service.duration} minutos</p>
              ${booking.notes ? `<p><strong>Notas:</strong> ${booking.notes}</p>` : ''}
            </div>
          </div>
        </div>
      </body>
    </html>
  `
}
