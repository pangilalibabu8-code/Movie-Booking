import api from './api'

export const getSeatAvailability = async (movieId, show) => {
  const { data } = await api.get(`/bookings/seats/${movieId}/${encodeURIComponent(show)}`)
  return data
}

export const createBooking = async (booking) => {
  const { data } = await api.post('/bookings', booking)
  return data
}

export const getMyBookings = async () => {
  const { data } = await api.get('/bookings')
  return data
}

export const cancelBooking = async (bookingId) => {
  const { data } = await api.delete(`/bookings/${bookingId}`)
  return data
}
