import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { cancelBooking, getMyBookings } from '../services/bookingService'

function MyBookings() {
  const [bookings, setBookings] = useState(null)
  const [error, setError] = useState('')
  const [cancellingId, setCancellingId] = useState(null)

  useEffect(() => {
    const loadBookings = async () => {
      try {
        setBookings(await getMyBookings())
      } catch {
        setError('We could not load your bookings.')
        setBookings([])
      }
    }

    loadBookings()
  }, [])

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Cancel this booking?')) return

    try {
      setCancellingId(bookingId)
      setError('')
      const result = await cancelBooking(bookingId)
      setBookings((currentBookings) => currentBookings.map((booking) => booking._id === bookingId ? { ...booking, status: result.booking.status } : booking))
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'This booking could not be cancelled.')
    } finally {
      setCancellingId(null)
    }
  }

  return (
    <section className="my-bookings-page">
      <div className="catalog-heading">
        <div><p className="eyebrow">Your tickets</p><h1>My bookings.</h1></div>
        <Link className="text-link" to="/movies">Find another film -&gt;</Link>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      {bookings === null ? <p className="route-status">Loading your tickets...</p> : bookings.length === 0 ? <p className="empty-state">You have no bookings yet.</p> : <div className="booking-list">{bookings.map((booking) => (
        <article className="booking-card" key={booking._id}>
          <div className="booking-card-main">
            <div className="booking-poster-mini">
              {booking.movie?.poster ? (
                <img src={booking.movie.poster} alt={`${booking.movie.title} poster`} onError={(event) => {
                  event.currentTarget.style.display = 'none'
                  event.currentTarget.parentElement.classList.add('poster-fallback-visible')
                }} />
              ) : null}
              <div className={`poster-fallback ${booking.movie?.poster ? 'poster-fallback-hidden' : 'poster-fallback-visible'}`}>
                {booking.movie?.title?.slice(0, 1).toUpperCase() || 'M'}
              </div>
            </div>
            <div className="booking-card-content">
              <p className="movie-meta booking-status">{booking.status}</p>
              <h2>{booking.movie?.title || 'Movie'}</h2>
              <div className="booking-meta-grid">
                <div><span>Theatre</span><strong>CINEPASS Main Hall</strong></div>
                <div><span>Date</span><strong>{new Date(booking.createdAt || Date.now()).toLocaleDateString()}</strong></div>
                <div><span>Showtime</span><strong>{booking.show}</strong></div>
                <div><span>Seats</span><strong>{booking.seats?.join(', ') || '—'}</strong></div>
              </div>
            </div>
          </div>
          <div className="booking-card-side">
            <strong>₹{booking.totalAmount}</strong>
            {booking.status === 'confirmed' ? (
              <button className="text-button danger-button" type="button" disabled={cancellingId === booking._id} onClick={() => handleCancel(booking._id)}>{cancellingId === booking._id ? 'Cancelling...' : 'Cancel booking'}</button>
            ) : (
              <span className="cancelled-label">Cancelled</span>
            )}
          </div>
        </article>
      ))}</div>}
    </section>
  )
}

export default MyBookings
