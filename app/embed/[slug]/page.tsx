'use client'

// This is the embeddable version - same as public calendar but optimized for iframe
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'

interface Service {
  id: string
  name: string
  description: string
  duration: number
  price: number
  color: string
}

export default function EmbedCalendar() {
  const params = useParams()
  const slug = params.slug as string

  const [services, setServices] = useState<Service[]>([])
  const [selectedService, setSelectedService] = useState<Service | null>(null)
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [availableSlots, setAvailableSlots] = useState<Date[]>([])
  const [selectedSlot, setSelectedSlot] = useState<Date | null>(null)
  const [loading, setLoading] = useState(true)
  const [bookingForm, setBookingForm] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    notes: ''
  })
  const [showSuccess, setShowSuccess] = useState(false)

  useEffect(() => {
    fetchClientData()
  }, [slug])

  useEffect(() => {
    if (selectedService && selectedDate) {
      fetchAvailableSlots()
    }
  }, [selectedService, selectedDate])

  const fetchClientData = async () => {
    try {
      const servicesRes = await fetch(`/api/services?clientSlug=${slug}`)
      if (servicesRes.ok) {
        const servicesData = await servicesRes.json()
        setServices(servicesData)
      }

      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      setSelectedDate(tomorrow)
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchAvailableSlots = async () => {
    if (!selectedService || !selectedDate) return

    try {
      const dateStr = selectedDate.toISOString().split('T')[0]
      const res = await fetch(
        `/api/calendar/available-slots?clientSlug=${slug}&serviceId=${selectedService.id}&date=${dateStr}`
      )

      if (res.ok) {
        const data = await res.json()
        setAvailableSlots(data.slots.map((slot: string) => new Date(slot)))
      }
    } catch (error) {
      console.error('Error fetching slots:', error)
    }
  }

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedService || !selectedSlot) return

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientSlug: slug,
          serviceId: selectedService.id,
          startTime: selectedSlot.toISOString(),
          ...bookingForm
        })
      })

      if (res.ok) {
        setShowSuccess(true)
        setBookingForm({ customerName: '', customerEmail: '', customerPhone: '', notes: '' })
        setSelectedSlot(null)
        fetchAvailableSlots()
      } else {
        const error = await res.json()
        alert(error.error || 'Error al crear la reserva')
      }
    } catch (error) {
      console.error('Error creating booking:', error)
      alert('Error al crear la reserva')
    }
  }

  const changeDateBy = (days: number) => {
    if (!selectedDate) return
    const newDate = new Date(selectedDate)
    newDate.setDate(newDate.getDate() + days)
    setSelectedDate(newDate)
    setSelectedSlot(null)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
          <p className="text-sm">Cargando...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 bg-white min-h-screen">
      <div className="max-w-3xl mx-auto">
        {showSuccess && (
          <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-3 py-2 rounded text-sm">
            ¡Reserva confirmada! Revisa tu email.
          </div>
        )}

        {/* Services */}
        <div className="mb-6">
          <h3 className="font-semibold mb-3 text-sm">Selecciona un servicio</h3>
          <div className="space-y-2">
            {services.map((service) => (
              <button
                key={service.id}
                onClick={() => {
                  setSelectedService(service)
                  setSelectedSlot(null)
                }}
                className={`w-full p-3 border rounded text-left text-sm ${
                  selectedService?.id === service.id
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-gray-200 hover:border-blue-300'
                }`}
              >
                <div className="font-semibold">{service.name}</div>
                <div className="text-xs text-gray-600">
                  {service.duration} min {service.price ? `• $${service.price}` : ''}
                </div>
              </button>
            ))}
          </div>
        </div>

        {selectedService && (
          <>
            {/* Date Navigation */}
            <div className="mb-6">
              <h3 className="font-semibold mb-3 text-sm">Selecciona fecha y hora</h3>
              <div className="flex items-center gap-2 mb-3">
                <button
                  onClick={() => changeDateBy(-1)}
                  className="px-3 py-1 bg-gray-200 rounded text-sm hover:bg-gray-300"
                >
                  ←
                </button>
                <div className="flex-1 text-center text-sm font-medium">
                  {selectedDate?.toLocaleDateString('es-ES', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric'
                  })}
                </div>
                <button
                  onClick={() => changeDateBy(1)}
                  className="px-3 py-1 bg-gray-200 rounded text-sm hover:bg-gray-300"
                >
                  →
                </button>
              </div>

              {availableSlots.length > 0 ? (
                <div className="grid grid-cols-3 gap-2">
                  {availableSlots.map((slot, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedSlot(slot)}
                      className={`py-2 px-2 rounded text-sm font-medium ${
                        selectedSlot?.getTime() === slot.getTime()
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 hover:bg-gray-200'
                      }`}
                    >
                      {slot.toLocaleTimeString('es-ES', {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-gray-600 text-center py-3 text-sm">
                  No hay horarios disponibles
                </p>
              )}
            </div>

            {selectedSlot && (
              <form onSubmit={handleBooking} className="space-y-3">
                <div>
                  <input
                    type="text"
                    placeholder="Nombre completo *"
                    value={bookingForm.customerName}
                    onChange={(e) =>
                      setBookingForm({ ...bookingForm, customerName: e.target.value })
                    }
                    required
                    className="w-full px-3 py-2 border rounded text-sm"
                  />
                </div>

                <div>
                  <input
                    type="email"
                    placeholder="Email *"
                    value={bookingForm.customerEmail}
                    onChange={(e) =>
                      setBookingForm({ ...bookingForm, customerEmail: e.target.value })
                    }
                    required
                    className="w-full px-3 py-2 border rounded text-sm"
                  />
                </div>

                <div>
                  <input
                    type="tel"
                    placeholder="Teléfono"
                    value={bookingForm.customerPhone}
                    onChange={(e) =>
                      setBookingForm({ ...bookingForm, customerPhone: e.target.value })
                    }
                    className="w-full px-3 py-2 border rounded text-sm"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-blue-600 text-white py-2 rounded font-semibold hover:bg-blue-700 text-sm"
                >
                  Confirmar Reserva
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  )
}
