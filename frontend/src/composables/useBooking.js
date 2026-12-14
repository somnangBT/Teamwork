import { ref, computed, watch } from 'vue'
import api from '@/api/api'
import Cookies from 'js-cookie'
import { resolveAssetUrl, isRealJwt } from '@/utils/uploadImage'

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

const defaultSpecialists = [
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
]

const specialists = ref([...defaultSpecialists])

const fetchSpecialistsFromBackend = async () => {
  try {
    const res = await api.get('/users/specialists')
    const list = res?.data?.data
    if (Array.isArray(list) && list.length > 0) {
      const mapped = list.map((u) => {
        const match = defaultSpecialists.find(
          (d) => d.name.toLowerCase() === String(u.name || '').toLowerCase()
        )
        return {
          id: u.id,
          name: u.name,
          role: u.specialistRole || match?.role || 'Salon Specialist',
          rating: match?.rating || 4.95,
          avatar: u.avatar ? resolveAssetUrl(u.avatar) : (match?.avatar || defaultSpecialists[0].avatar),
          badge: match?.badge || 'SPECIALIST',
          experience: match?.experience || '5+ years',
          specialties: match?.specialties || []
        }
      })
      specialists.value = [defaultSpecialists[0], ...mapped]
    }
  } catch (err) {
    console.warn('Using default specialists list:', err?.message || err)
  }
}

const normalizeBackendAppointment = (apt) => ({
  id: apt.bookingCode || `BK-${apt.id}`,
  backendId: apt.id,
  serviceId: apt.serviceId || apt.service?.id,
  serviceTitle: apt.service?.title || 'Salon Service',
  servicePrice: Number(apt.totalAmount || apt.service?.price || 0),
  specialistId: apt.specialistId || apt.specialist?.id || 'any',
  specialistName: apt.specialist?.name || 'First Available Specialist',
  date: apt.date,
  time: apt.time,
  notes: apt.notes || '',
  status: apt.status || 'Confirmed',
  paymentStatus: apt.paymentStatus || 'Unpaid',
  createdAt: apt.createdAt || new Date().toISOString()
})

const fetchBookingsFromBackend = async () => {
  if (!isRealJwt(Cookies.get('accessToken'))) return bookings.value
  try {
    const res = await api.get('/appointments/my-appointments')
    const list = res?.data?.data
    if (Array.isArray(list)) {
      bookings.value = list.map(normalizeBackendAppointment)
      saveBookings()
    }
  } catch (err) {
    console.warn('Using local bookings cache:', err?.message || err)
  }
  return bookings.value
}

// Initialize once
loadBookings()
fetchSpecialistsFromBackend()

export function useBooking() {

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

    const numericServiceId = Number(bookingData.serviceId || bookingData.service?.id)
    const numericSpecialistId = Number(bookingData.specialistId || bookingData.specialist?.id)
    if (isRealJwt(Cookies.get('accessToken')) && numericServiceId > 0) {
      api.post('/appointments', {
        serviceId: numericServiceId,
        specialistId: Number.isFinite(numericSpecialistId) && numericSpecialistId > 0 ? numericSpecialistId : undefined,
        date: bookingData.date,
        time: bookingData.time,
        notes: bookingData.notes,
        paymentMethod: bookingData.paymentMethod
      }).then((res) => {
        const created = res?.data?.data
        if (created) {
          const idx = bookings.value.findIndex((b) => b.id === bookingId)
          if (idx !== -1) {
            bookings.value[idx] = {
              ...bookings.value[idx],
              id: created.bookingCode || bookings.value[idx].id,
              backendId: created.id
            }
            activeBookingReceipt.value = bookings.value[idx]
            saveBookings()
          }
        }
      }).catch((err) => {
        console.warn('Backend create appointment skipped/failed:', err?.message || err)
      })
    }

    return newBooking
  }

  const updateBookingStatus = (id, newStatus) => {
    const idx = bookings.value.findIndex(b => b.id === id)
    if (idx !== -1) {
      bookings.value[idx].status = newStatus
      const backendId = bookings.value[idx].backendId
      saveBookings()

      if (backendId && isRealJwt(Cookies.get('accessToken'))) {
        api.patch(`/appointments/${backendId}/status`, { status: newStatus }).catch((err) => {
          console.warn('Backend status update skipped/failed:', err?.message || err)
        })
      }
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
      const backendId = bookings.value[idx].backendId
      saveBookings()

      if (backendId && isRealJwt(Cookies.get('accessToken'))) {
        api.patch(`/appointments/${backendId}/cancel`).catch((err) => {
          console.warn('Backend cancel appointment skipped/failed:', err?.message || err)
        })
      }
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
    fetchBookingsFromBackend,
    fetchSpecialistsFromBackend,
    activeBookingsCount
  }
}
