import api from './api'

export const getBookingStats = async () => {
  const { data } = await api.get('/bookings/stats')
  return data
}

export const getUsers = async () => {
  const { data } = await api.get('/auth/users')
  return data
}
