'use client'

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

export default function PublicCalendar() {
  const params = useParams()
  const slug = params.slug as string

  const [client, setClient] = useState<any>(null)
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

      // Set initial date to tomorrow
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
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>Cargando calendario...</p>
        </div>
      </div>
    )
  }

  if (services.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            No hay servicios disponibles
          </h1>
          <p className="text-gray-600">Este calendario aún no tiene servicios configurados.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-xl p-6 md:p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">
            Reserva tu Cita
          </h1>

          {showSuccess && (
            <div className="mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
              ¡Reserva confirmada! Revisa tu email para más detalles.
              <button
                onClick={() => setShowSuccess(false)}
                className="float-right font-bold"
              >
                ×
              </button>
            </div>
          )}

          {/* Step 1: Select Service */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4">1. Selecciona un servicio</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {services.map((service) => (
                <button
                  key={service.id}
                  onClick={() => {
                    setSelectedService(service)
                    setSelectedSlot(null)
                  }}
                  className={`p-4 border-2 rounded-lg text-left transition ${
                    selectedService?.id === service.id
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-gray-200 hover:border-blue-300'
                  }`}
                >
                  <h3 className="font-semibold text-lg">{service.name}</h3>
                  {service.description && (
                    <p className="text-sm text-gray-600 mt-1">{service.description}</p>
                  )}
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-sm text-gray-500">{service.duration} min</span>
                    {service.price && (
                      <span className="font-semibold">${service.price}</span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {selectedService && (
            <>
              {/* Step 2: Select Date */}
              <div className="mb-8">
                <h2 className="text-xl font-semibold mb-4">2. Selecciona una fecha</h2>
                <div className="flex items-center gap-4 mb-4">
                  <button
                    onClick={() => changeDateBy(-1)}
                    className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
                  >
                    ← Anterior
                  </button>
                  <div className="flex-1 text-center font-semibold">
                    {selectedDate?.toLocaleDateString('es-ES', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </div>
                  <button
                    onClick={() => changeDateBy(1)}
                    className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
                  >
                    Siguiente →
                  </button>
                </div>

                {/* Step 3: Select Time */}
                <h3 className="text-lg font-semibold mb-3">3. Selecciona una hora</h3>
                {availableSlots.length > 0 ? (
                  <div className="grid grid-cols-3 md:grid-cols-4 gap-2">
                    {availableSlots.map((slot, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedSlot(slot)}
                        className={`py-2 px-3 rounded-lg font-medium transition ${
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
                  <p className="text-gray-600 text-center py-4">
                    No hay horarios disponibles para esta fecha
                  </p>
                )}
              </div>

              {selectedSlot && (
                <div className="mb-8">
                  <h2 className="text-xl font-semibold mb-4">4. Tus datos</h2>
                  <form onSubmit={handleBooking} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Nombre completo *
                      </label>
                      <input
                        type="text"
                        value={bookingForm.customerName}
                        onChange={(e) =>
                          setBookingForm({ ...bookingForm, customerName: e.target.value })
                        }
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email *
                      </label>
                      <input
                        type="email"
                        value={bookingForm.customerEmail}
                        onChange={(e) =>
                          setBookingForm({ ...bookingForm, customerEmail: e.target.value })
                        }
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Teléfono
                      </label>
                      <input
                        type="tel"
                        value={bookingForm.customerPhone}
                        onChange={(e) =>
                          setBookingForm({ ...bookingForm, customerPhone: e.target.value })
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Notas adicionales
                      </label>
                      <textarea
                        value={bookingForm.notes}
                        onChange={(e) =>
                          setBookingForm({ ...bookingForm, notes: e.target.value })
                        }
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
                    >
                      Confirmar Reserva
                    </button>
                  </form>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
