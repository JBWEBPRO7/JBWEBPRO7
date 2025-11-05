import Link from 'next/link'

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-4xl mx-auto px-4 text-center">
        <h1 className="text-5xl font-bold text-gray-900 mb-6">
          BookingCalendar
        </h1>
        <p className="text-xl text-gray-700 mb-8">
          Sistema completo de gestión de calendarios y reservas con integración de IA
        </p>

        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-3xl mb-3">📅</div>
            <h3 className="font-semibold text-lg mb-2">Calendario Inteligente</h3>
            <p className="text-gray-600 text-sm">
              Gestiona reservas y visitas con horarios personalizables
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-3xl mb-3">🤖</div>
            <h3 className="font-semibold text-lg mb-2">API para IA</h3>
            <p className="text-gray-600 text-sm">
              Integración con agentes de IA desde Flowise o n8n
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-3xl mb-3">🔔</div>
            <h3 className="font-semibold text-lg mb-2">Notificaciones</h3>
            <p className="text-gray-600 text-sm">
              Email SMTP y webhooks para Telegram y más
            </p>
          </div>
        </div>

        <div className="flex gap-4 justify-center">
          <Link
            href="/login"
            className="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
          >
            Iniciar Sesión
          </Link>
          <Link
            href="/api-docs"
            className="px-8 py-3 bg-white text-blue-600 rounded-lg font-semibold hover:bg-gray-50 transition border-2 border-blue-600"
          >
            Ver API Docs
          </Link>
        </div>
      </div>
    </div>
  )
}
