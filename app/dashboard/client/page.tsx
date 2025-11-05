'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'

export default function ClientDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [stats, setStats] = useState({
    totalBookings: 0,
    todayBookings: 0,
    upcomingBookings: 0
  })
  const [client, setClient] = useState<any>(null)

  useEffect(() => {
    if (status === 'loading') return

    if (!session || session.user.role !== 'CLIENT') {
      router.push('/login')
      return
    }

    fetchDashboardData()
  }, [session, status, router])

  const fetchDashboardData = async () => {
    try {
      // Fetch client info
      const clientRes = await fetch(`/api/admin/clients/${session?.user.clientId}`)
      if (clientRes.ok) {
        const clientData = await clientRes.json()
        setClient(clientData)
      }

      // Fetch bookings
      const bookingsRes = await fetch(`/api/bookings?clientSlug=${client?.slug}`)
      if (bookingsRes.ok) {
        const bookings = await bookingsRes.json()
        const today = new Date().setHours(0, 0, 0, 0)
        const todayEnd = new Date().setHours(23, 59, 59, 999)

        setStats({
          totalBookings: bookings.length,
          todayBookings: bookings.filter((b: any) => {
            const bookingDate = new Date(b.startTime).getTime()
            return bookingDate >= today && bookingDate <= todayEnd
          }).length,
          upcomingBookings: bookings.filter((b: any) =>
            new Date(b.startTime) > new Date() && b.status !== 'CANCELLED'
          ).length
        })
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    }
  }

  if (!client) {
    return <div className="p-8">Cargando...</div>
  }

  const calendarUrl = `${window.location.origin}/calendar/${client.slug}`
  const embedCode = `<iframe src="${window.location.origin}/embed/${client.slug}" width="100%" height="600" frameborder="0"></iframe>`

  return (
    <div className="max-w-7xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">
        Panel de {client.businessName}
      </h1>

      {/* Stats */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-gray-600 text-sm font-medium">Total Reservas</h3>
          <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalBookings}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-gray-600 text-sm font-medium">Reservas Hoy</h3>
          <p className="text-3xl font-bold text-blue-600 mt-2">{stats.todayBookings}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-gray-600 text-sm font-medium">Próximas</h3>
          <p className="text-3xl font-bold text-green-600 mt-2">{stats.upcomingBookings}</p>
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Enlaces Rápidos</h2>
          <div className="space-y-3">
            <Link
              href={`/calendar/${client.slug}`}
              target="_blank"
              className="block text-blue-600 hover:text-blue-800"
            >
              Ver Calendario Público →
            </Link>
            <Link
              href="/dashboard/client/services"
              className="block text-blue-600 hover:text-blue-800"
            >
              Gestionar Servicios →
            </Link>
            <Link
              href="/dashboard/client/bookings"
              className="block text-blue-600 hover:text-blue-800"
            >
              Ver Reservas →
            </Link>
            <Link
              href="/dashboard/client/settings"
              className="block text-blue-600 hover:text-blue-800"
            >
              Configuración →
            </Link>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Integraciones</h2>
          <div className="space-y-3">
            <Link
              href="/dashboard/client/webhooks"
              className="block text-blue-600 hover:text-blue-800"
            >
              Configurar Webhooks →
            </Link>
            <Link
              href="/dashboard/client/smtp"
              className="block text-blue-600 hover:text-blue-800"
            >
              Configurar Email SMTP →
            </Link>
            <Link
              href="/dashboard/client/api-keys"
              className="block text-blue-600 hover:text-blue-800"
            >
              API Keys →
            </Link>
            <Link
              href="/api-docs"
              target="_blank"
              className="block text-blue-600 hover:text-blue-800"
            >
              Documentación API →
            </Link>
          </div>
        </div>
      </div>

      {/* Calendar URL */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h2 className="text-xl font-semibold mb-4">URL de tu Calendario</h2>
        <div className="flex gap-2">
          <input
            type="text"
            value={calendarUrl}
            readOnly
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
          />
          <button
            onClick={() => {
              navigator.clipboard.writeText(calendarUrl)
              alert('URL copiada al portapapeles')
            }}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Copiar
          </button>
        </div>
      </div>

      {/* Embed Code */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">Código para Embeber</h2>
        <p className="text-sm text-gray-600 mb-3">
          Copia este código y pégalo en tu sitio web:
        </p>
        <div className="flex gap-2">
          <textarea
            value={embedCode}
            readOnly
            rows={3}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 font-mono text-sm"
          />
          <button
            onClick={() => {
              navigator.clipboard.writeText(embedCode)
              alert('Código copiado al portapapeles')
            }}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 self-start"
          >
            Copiar
          </button>
        </div>
      </div>
    </div>
  )
}
