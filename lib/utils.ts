export function cn(...classes: (string | undefined | null | false)[]) {
  return classes.filter(Boolean).join(' ')
}

export function generateApiKey(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let result = 'cal_'
  for (let i = 0; i < 32; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

export function isTimeSlotAvailable(
  bookings: Array<{ startTime: Date; endTime: Date }>,
  startTime: Date,
  endTime: Date
): boolean {
  return !bookings.some(
    (booking) =>
      (startTime >= booking.startTime && startTime < booking.endTime) ||
      (endTime > booking.startTime && endTime <= booking.endTime) ||
      (startTime <= booking.startTime && endTime >= booking.endTime)
  )
}

export function generateTimeSlots(
  workingHours: { startTime: string; endTime: string },
  slotDuration: number,
  existingBookings: Array<{ startTime: Date; endTime: Date }>,
  date: Date
): Date[] {
  const slots: Date[] = []

  const [startHour, startMinute] = workingHours.startTime.split(':').map(Number)
  const [endHour, endMinute] = workingHours.endTime.split(':').map(Number)

  const startDate = new Date(date)
  startDate.setHours(startHour, startMinute, 0, 0)

  const endDate = new Date(date)
  endDate.setHours(endHour, endMinute, 0, 0)

  let currentSlot = new Date(startDate)

  while (currentSlot < endDate) {
    const slotEnd = new Date(currentSlot.getTime() + slotDuration * 60000)

    if (slotEnd <= endDate && isTimeSlotAvailable(existingBookings, currentSlot, slotEnd)) {
      slots.push(new Date(currentSlot))
    }

    currentSlot = new Date(currentSlot.getTime() + slotDuration * 60000)
  }

  return slots
}

export function validateEmail(email: string): boolean {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return re.test(email)
}

export function formatDate(date: Date, locale: string = 'es-ES'): string {
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(date)
}

export function formatTime(date: Date, locale: string = 'es-ES'): string {
  return new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit'
  }).format(date)
}
