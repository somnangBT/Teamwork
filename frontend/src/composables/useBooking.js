import { ref, computed, watch } from 'vue'

const STORAGE_KEY = 'salon_beauty_bookings_v3'

// Global shared state across components
const isBookingModalOpen = ref(false)
const isMyAppointmentsOpen = ref(false)
const selectedService = ref(null)
const activeStep = ref(1)
const activeBookingReceipt = ref(null)

// Persisted Bookings List (fully dynamic, starts empty)
const bookings = ref([])

// Load initial bookings from localStorage
const loadBookings = () => {
  try {
    // Clear out any legacy hardcoded mock items from prior versions
    localStorage.removeItem('salon_beauty_bookings_v2')
    localStorage.removeItem('salon_beauty_bookings')

    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      bookings.value = JSON.parse(saved)
    } else {
      bookings.value = []
      saveBookings()
    }
  } catch (e) {
    console.error('Failed to load bookings:', e)
    bookings.value = []
  }
}

const saveBookings = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings.value))
  } catch (e) {
    console.error('Failed to save bookings:', e)
  }
}

// Watch for changes and persist
watch(bookings, () => {
  saveBookings()
}, { deep: true })

// Initialize once
loadBookings()

export function useBooking() {
  // Available Women's Beauty & Hair Salon Specialists
  const specialists = ref([
    {
      id: 'any',
      name: 'First Available Specialist',
      role: 'Fastest Booking Availability',
      rating: 5.0,
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80',
      badge: 'FASTEST',
      experience: '5+ years'
    },
    {
      id: 'elena',
      name: 'Elena Rostova',
      role: 'Creative Hair & Blowout Director',
      rating: 4.98,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80',
      badge: 'DIRECTOR',
      experience: '8 years',
      specialties: ['Precision Cuts', 'Silk Blowouts', 'Bridal Updos']
    },
    {
      id: 'marcus',
      name: 'Marcus Vance',
      role: 'Balayage & Color Specialist',
      rating: 4.95,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80',
      badge: 'COLOR PRO',
      experience: '6 years',
      specialties: ['Balayage', 'Gloss Toning', 'Keratin Repair']
    },
    {
      id: 'sophia',
      name: 'Sophia Laurent',
      role: 'Botanical Head Spa & Facialist',
      rating: 4.92,
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80',
      badge: 'SPA',
      experience: '5 years',
      specialties: ['Herbal Head Spa', 'Radiance Facials', 'Aromatherapy']
    },
    {
      id: 'chloe',
      name: 'Chloe Lin',
      role: 'Nail Artistry & Lash Stylist',
      rating: 4.90,
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80',
      badge: 'NAILS & GLAM',
      experience: '4 years',
      specialties: ['Gel Manicure', 'Nail Art', 'Cuticle Therapy']
    }
  ])

  // Available Time Slots
  const timeSlots = {
    morning: ['09:00 AM', '10:00 AM', '11:00 AM', '11:30 AM'],
    afternoon: ['01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM'],
    evening: ['05:00 PM', '06:00 PM', '07:00 PM']
  }

  const openBooking = (service = null) => {
    selectedService.value = service
    activeStep.value = service ? 2 : 1
    activeBookingReceipt.value = null
    isBookingModalOpen.value = true
  }

  const closeBooking = () => {
    isBookingModalOpen.value = false
    selectedService.value = null
    activeStep.value = 1
  }

  const openAppointments = () => {
    isMyAppointmentsOpen.value = true
  }

  const closeAppointments = () => {
    isMyAppointmentsOpen.value = false
  }

  const createBooking = (bookingData) => {
    const bookingId = 'BK-' + Math.floor(100000 + Math.random() * 900000)
    const newBooking = {
      id: bookingId,
      ...bookingData,
      status: bookingData.status || 'Confirmed',
      createdAt: new Date().toISOString()
    }

    bookings.value.unshift(newBooking)
    activeBookingReceipt.value = newBooking
    activeStep.value = 5
    saveBookings()
    return newBooking
  }

  const updateBookingStatus = (id, newStatus) => {
    const idx = bookings.value.findIndex(b => b.id === id)
    if (idx !== -1) {
      bookings.value[idx].status = newStatus
      saveBookings()
    }
  }

  const updateBookingDetails = (id, updatedFields) => {
    const idx = bookings.value.findIndex(b => b.id === id)
    if (idx !== -1) {
      bookings.value[idx] = {
        ...bookings.value[idx],
        ...updatedFields
      }
      saveBookings()
    }
  }

  const cancelBooking = (id) => {
    const idx = bookings.value.findIndex(b => b.id === id)
    if (idx !== -1) {
      bookings.value[idx].status = 'Cancelled'
      saveBookings()
    }
  }

  const deleteBookingPermanent = (id) => {
    const idx = bookings.value.findIndex(b => b.id === id)
    if (idx !== -1) {
      bookings.value.splice(idx, 1)
      saveBookings()
    }
  }

  const clearBookings = () => {
    bookings.value = []
    saveBookings()
  }

  const activeBookingsCount = computed(() => {
    return bookings.value.filter(b => {
      const s = (b.status || '').toLowerCase()
      return s === 'confirmed' || s === 'in progress'
    }).length
  })

  return {
    isBookingModalOpen,
    isMyAppointmentsOpen,
    selectedService,
    activeStep,
    activeBookingReceipt,
    bookings,
    specialists,
    timeSlots,
    openBooking,
    closeBooking,
    openAppointments,
    closeAppointments,
    createBooking,
    updateBookingStatus,
    updateBookingDetails,
    cancelBooking,
    deleteBookingPermanent,
    clearBookings,
    activeBookingsCount
  }
}
