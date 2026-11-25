import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { createBooking, getSeatAvailability } from '../services/bookingService'
import { getMovie } from '../services/movieService'

const shows = ['10:00 AM', '1:00 PM', '4:30 PM', '7:30 PM']
const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']
const seats = rows.flatMap((row) => Array.from({ length: 8 }, (_, index) => `${row}${index + 1}`))
const ticketPrice = 200
const theatres = ['CINEPASS Main Hall', 'Luna Screen 2', 'Aurora Deluxe']
const dates = ['Today', 'Tomorrow', 'Wed 15', 'Thu 16']

function Bookings() {
  const [searchParams] = useSearchParams()
  const movieId = searchParams.get('movieId')
  const [movie, setMovie] = useState(null)
  const [selectedTheatre, setSelectedTheatre] = useState(theatres[0])
  const [selectedDate, setSelectedDate] = useState(dates[0])
  const [selectedShow, setSelectedShow] = useState(shows[0])
  const [bookedSeats, setBookedSeats] = useState([])
  const [selectedSeats, setSelectedSeats] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const loadBookingData = async () => {
      if (!movieId) {
        setError('Choose a movie before selecting tickets.')
        setIsLoading(false)
        return
      }

      try {
        setIsLoading(true)
        setError('')
        const [movieData, availability] = await Promise.all([
          getMovie(movieId),
          getSeatAvailability(movieId, selectedShow),
        ])
        setMovie(movieData)
        setBookedSeats(availability.seats || [])
      } catch (requestError) {
        setError(requestError.response?.data?.message || 'Booking details are unavailable.')
      } finally {
        setIsLoading(false)
      }
    }

    loadBookingData()
  }, [movieId, selectedShow])

  const totalAmount = useMemo(() => selectedSeats.length * ticketPrice, [selectedSeats])

  const handleShowChange = (show) => {
    setSelectedShow(show)
    setSelectedSeats([])
    setSuccess('')
  }

  const toggleSeat = (seat) => {
    setSuccess('')
    setSelectedSeats((currentSeats) => currentSeats.includes(seat)
      ? currentSeats.filter((currentSeat) => currentSeat !== seat)
      : [...currentSeats, seat])
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (selectedSeats.length === 0) {
      setError('Select at least one available seat.')
      return
    }

    try {
      setIsSubmitting(true)
      setError('')
      const booking = await createBooking({ movie: movieId, show: selectedShow, seats: selectedSeats, totalAmount })
      setSelectedSeats([])
      setSuccess(`Booking confirmed. Your booking ID is ${booking._id}.`)
      const availability = await getSeatAvailability(movieId, selectedShow)
      setBookedSeats(availability.seats || [])
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Your booking could not be completed.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) return <p className="route-status">Preparing the auditorium...</p>
  if (error && !movie) return <section className="booking-page"><p className="form-error" role="alert">{error}</p><Link className="text-link" to="/movies">Back to movies</Link></section>

  return (
    <section className="booking-page">
      <div className="booking-heading">
        <div>
          <p className="eyebrow">Reserve a seat</p>
          <h1>{movie?.title || 'Book tickets'}</h1>
        </div>
        <Link className="back-link" to={`/movies/${movieId}`}>← Movie details</Link>
      </div>
      <div className="booking-layout">
        <div className="booking-controls">
          <div className="booking-section">
            <p className="section-label">Choose a theatre</p>
            <div className="show-list theatre-list">
              {theatres.map((theatre) => (
                <button
                  className={selectedTheatre === theatre ? 'show-button selected' : 'show-button'}
                  type="button"
                  key={theatre}
                  onClick={() => setSelectedTheatre(theatre)}
                >
                  {theatre}
                </button>
              ))}
            </div>
          </div>
          <div className="booking-section">
            <p className="section-label">Choose a date</p>
            <div className="show-list date-list">
              {dates.map((date) => (
                <button
                  className={selectedDate === date ? 'show-button selected' : 'show-button'}
                  type="button"
                  key={date}
                  onClick={() => setSelectedDate(date)}
                >
                  {date}
                </button>
              ))}
            </div>
          </div>
          <div className="booking-section">
            <p className="section-label">Choose a show</p>
            <div className="show-list">
              {shows.map((show) => <button className={selectedShow === show ? 'show-button selected' : 'show-button'} type="button" key={show} onClick={() => handleShowChange(show)}>{show}</button>)}
            </div>
          </div>
          <div className="booking-section">
            <div className="seat-heading"><p className="section-label">Choose seats</p><span>{selectedSeats.length} selected</span></div>
            <div className="screen">SCREEN</div>
            <div className="seat-grid" aria-label="Seat selection">
              {seats.map((seat) => {
                const isBooked = bookedSeats.includes(seat)
                const isSelected = selectedSeats.includes(seat)
                return <button className={`seat ${isBooked ? 'booked' : ''} ${isSelected ? 'selected' : ''}`} type="button" key={seat} disabled={isBooked} aria-label={`${seat}${isBooked ? ' booked' : ''}`} onClick={() => toggleSeat(seat)}>{seat}</button>
              })}
            </div>
            <div className="seat-legend"><span><i className="legend-dot available" />Available</span><span><i className="legend-dot chosen" />Selected</span><span><i className="legend-dot occupied" />Booked</span></div>
          </div>
        </div>
        <aside className="booking-summary">
          <p className="section-label">Order summary</p>
          <h2>{selectedDate}</h2>
          <p className="summary-movie">{movie?.title}</p>
          <div className="summary-row"><span>Theatre</span><strong>{selectedTheatre}</strong></div>
          <div className="summary-row"><span>Showtime</span><strong>{selectedShow}</strong></div>
          <div className="summary-row"><span>Seats</span><strong>{selectedSeats.length ? selectedSeats.join(', ') : 'None selected'}</strong></div>
          <div className="summary-row total-row"><span>Total</span><strong>₹{totalAmount}</strong></div>
          {success && <p className="success-message" role="status">{success}</p>}
          {error && movie && <p className="form-error" role="alert">{error}</p>}
          <form onSubmit={handleSubmit}><button className="form-button" type="submit" disabled={isSubmitting || selectedSeats.length === 0}>{isSubmitting ? 'Confirming...' : 'Confirm booking'}</button></form>
          <p className="price-note">₹{ticketPrice} per seat</p>
        </aside>
      </div>
    </section>
  )
}

export default Bookings
