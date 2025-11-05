export default function ApiDocs() {
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-4xl font-bold mb-8">Documentación API - BookingCalendar</h1>

        <div className="prose max-w-none">
          <section className="mb-8">
            <h2 className="text-2xl font-bold mb-4">Autenticación</h2>
            <p className="mb-4">
              Para usar la API, necesitas una API Key que puedes generar desde tu dashboard de cliente.
            </p>
            <div className="bg-gray-100 p-4 rounded-lg font-mono text-sm mb-4">
              Authorization: Bearer YOUR_API_KEY
            </div>
            <p className="text-sm text-gray-600">
              También puedes usar el header <code className="bg-gray-100 px-2 py-1 rounded">X-API-Key: YOUR_API_KEY</code>
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-bold mb-4">Endpoints Principales</h2>

            {/* Get Services */}
            <div className="mb-6 border-l-4 border-blue-500 pl-4">
              <h3 className="text-xl font-semibold mb-2">
                <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm mr-2">GET</span>
                /api/services
              </h3>
              <p className="mb-2">Obtiene la lista de servicios disponibles de un cliente.</p>
              <div className="bg-gray-100 p-4 rounded-lg">
                <p className="font-semibold mb-2">Query Parameters:</p>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  <li><code>clientSlug</code> (required) - El slug único del cliente</li>
                </ul>
                <p className="font-semibold mt-4 mb-2">Ejemplo:</p>
                <pre className="text-xs overflow-x-auto">
{`GET /api/services?clientSlug=mi-negocio

Response:
[
  {
    "id": "service_123",
    "name": "Consulta General",
    "description": "Consulta médica general",
    "duration": 30,
    "price": 50,
    "color": "#0ea5e9"
  }
]`}
                </pre>
              </div>
            </div>

            {/* Get Available Slots */}
            <div className="mb-6 border-l-4 border-blue-500 pl-4">
              <h3 className="text-xl font-semibold mb-2">
                <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm mr-2">GET</span>
                /api/calendar/available-slots
              </h3>
              <p className="mb-2">Obtiene los horarios disponibles para un servicio en una fecha específica.</p>
              <div className="bg-gray-100 p-4 rounded-lg">
                <p className="font-semibold mb-2">Query Parameters:</p>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  <li><code>clientSlug</code> (required) - El slug del cliente</li>
                  <li><code>serviceId</code> (required) - ID del servicio</li>
                  <li><code>date</code> (required) - Fecha en formato YYYY-MM-DD</li>
                </ul>
                <p className="font-semibold mt-4 mb-2">Ejemplo:</p>
                <pre className="text-xs overflow-x-auto">
{`GET /api/calendar/available-slots?clientSlug=mi-negocio&serviceId=service_123&date=2025-11-10

Response:
{
  "slots": [
    "2025-11-10T09:00:00.000Z",
    "2025-11-10T09:30:00.000Z",
    "2025-11-10T10:00:00.000Z"
  ]
}`}
                </pre>
              </div>
            </div>

            {/* Create Booking */}
            <div className="mb-6 border-l-4 border-green-500 pl-4">
              <h3 className="text-xl font-semibold mb-2">
                <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm mr-2">POST</span>
                /api/bookings
              </h3>
              <p className="mb-2">Crea una nueva reserva. Este endpoint puede ser usado por agentes de IA.</p>
              <div className="bg-gray-100 p-4 rounded-lg">
                <p className="font-semibold mb-2">Request Body:</p>
                <pre className="text-xs overflow-x-auto mb-4">
{`{
  "clientSlug": "mi-negocio",
  "serviceId": "service_123",
  "customerName": "Juan Pérez",
  "customerEmail": "juan@email.com",
  "customerPhone": "+34600000000",
  "notes": "Primera visita",
  "startTime": "2025-11-10T09:00:00.000Z",
  "metadata": {
    "source": "flowise",
    "agentId": "agent_456"
  }
}`}
                </pre>
                <p className="font-semibold mb-2">Response:</p>
                <pre className="text-xs overflow-x-auto">
{`{
  "id": "booking_789",
  "clientId": "client_123",
  "serviceId": "service_123",
  "customerName": "Juan Pérez",
  "customerEmail": "juan@email.com",
  "startTime": "2025-11-10T09:00:00.000Z",
  "endTime": "2025-11-10T09:30:00.000Z",
  "status": "CONFIRMED",
  "createdAt": "2025-11-05T10:00:00.000Z"
}`}
                </pre>
              </div>
            </div>

            {/* Get Bookings */}
            <div className="mb-6 border-l-4 border-blue-500 pl-4">
              <h3 className="text-xl font-semibold mb-2">
                <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm mr-2">GET</span>
                /api/bookings
              </h3>
              <p className="mb-2">Lista todas las reservas. Requiere API Key.</p>
              <div className="bg-gray-100 p-4 rounded-lg">
                <p className="font-semibold mb-2">Headers:</p>
                <pre className="text-xs mb-4">X-API-Key: YOUR_API_KEY</pre>
                <p className="font-semibold mb-2">Query Parameters (opcional):</p>
                <ul className="list-disc list-inside space-y-1 text-sm mb-4">
                  <li><code>clientSlug</code> - Filtrar por cliente específico</li>
                </ul>
              </div>
            </div>

            {/* Cancel Booking */}
            <div className="mb-6 border-l-4 border-yellow-500 pl-4">
              <h3 className="text-xl font-semibold mb-2">
                <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-sm mr-2">PATCH</span>
                /api/bookings/[id]
              </h3>
              <p className="mb-2">Actualiza el estado de una reserva (ej: cancelar).</p>
              <div className="bg-gray-100 p-4 rounded-lg">
                <p className="font-semibold mb-2">Request Body:</p>
                <pre className="text-xs overflow-x-auto">
{`{
  "status": "CANCELLED"
}`}
                </pre>
                <p className="text-sm mt-2">Estados disponibles: PENDING, CONFIRMED, CANCELLED, COMPLETED</p>
              </div>
            </div>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-bold mb-4">Webhooks</h2>
            <p className="mb-4">
              Configura webhooks desde tu dashboard para recibir notificaciones cuando ocurren eventos.
            </p>
            <div className="bg-gray-100 p-4 rounded-lg">
              <p className="font-semibold mb-2">Eventos disponibles:</p>
              <ul className="list-disc list-inside space-y-1 text-sm mb-4">
                <li><code>booking.created</code> - Cuando se crea una nueva reserva</li>
                <li><code>booking.cancelled</code> - Cuando se cancela una reserva</li>
                <li><code>booking.confirmed</code> - Cuando se confirma una reserva</li>
                <li><code>booking.completed</code> - Cuando se completa una reserva</li>
              </ul>
              <p className="font-semibold mb-2">Payload del webhook:</p>
              <pre className="text-xs overflow-x-auto">
{`{
  "event": "booking.created",
  "timestamp": "2025-11-05T10:00:00.000Z",
  "webhookId": "webhook_123",
  "data": {
    "booking": { ... },
    "customer": { ... },
    "service": { ... }
  }
}`}
              </pre>
            </div>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-bold mb-4">Integración con Flowise / n8n</h2>
            <p className="mb-4">
              Para integrar con agentes de IA, sigue estos pasos:
            </p>
            <ol className="list-decimal list-inside space-y-2 mb-4">
              <li>Genera una API Key desde tu dashboard</li>
              <li>Usa el endpoint POST /api/bookings para crear reservas</li>
              <li>Usa GET /api/calendar/available-slots para consultar disponibilidad</li>
              <li>Incluye metadata personalizada en el campo "metadata" para tracking</li>
            </ol>
            <div className="bg-blue-50 border-l-4 border-blue-500 p-4">
              <p className="font-semibold mb-2">Ejemplo de configuración en n8n:</p>
              <pre className="text-xs overflow-x-auto">
{`Node: HTTP Request
Method: POST
URL: https://tu-dominio.com/api/bookings
Headers:
  Content-Type: application/json
  X-API-Key: {{$node["GetApiKey"].json["apiKey"]}}
Body:
  {
    "clientSlug": "mi-negocio",
    "serviceId": "{{$json["serviceId"]}}",
    "customerName": "{{$json["customerName"]}}",
    "customerEmail": "{{$json["customerEmail"]}}",
    "startTime": "{{$json["startTime"]}}",
    "metadata": {
      "source": "n8n",
      "workflowId": "{{$workflow.id}}"
    }
  }`}
              </pre>
            </div>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-bold mb-4">Códigos de Estado HTTP</h2>
            <table className="w-full border-collapse border border-gray-300">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-gray-300 px-4 py-2 text-left">Código</th>
                  <th className="border border-gray-300 px-4 py-2 text-left">Significado</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-gray-300 px-4 py-2">200</td>
                  <td className="border border-gray-300 px-4 py-2">Operación exitosa</td>
                </tr>
                <tr>
                  <td className="border border-gray-300 px-4 py-2">400</td>
                  <td className="border border-gray-300 px-4 py-2">Parámetros inválidos</td>
                </tr>
                <tr>
                  <td className="border border-gray-300 px-4 py-2">401</td>
                  <td className="border border-gray-300 px-4 py-2">No autorizado (API Key inválida)</td>
                </tr>
                <tr>
                  <td className="border border-gray-300 px-4 py-2">404</td>
                  <td className="border border-gray-300 px-4 py-2">Recurso no encontrado</td>
                </tr>
                <tr>
                  <td className="border border-gray-300 px-4 py-2">409</td>
                  <td className="border border-gray-300 px-4 py-2">Conflicto (horario no disponible)</td>
                </tr>
                <tr>
                  <td className="border border-gray-300 px-4 py-2">500</td>
                  <td className="border border-gray-300 px-4 py-2">Error del servidor</td>
                </tr>
              </tbody>
            </table>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-bold mb-4">Soporte</h2>
            <p>
              Para más información o soporte, contacta con el administrador del sistema.
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
