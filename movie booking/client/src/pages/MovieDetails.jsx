import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getMovie } from '../services/movieService'

function MovieDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [movie, setMovie] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const showtimes = [
    '10:00 AM',
    '1:00 PM',
    '4:30 PM',
    '7:30 PM',
    '10:15 PM',
  ]

  useEffect(() => {
    const loadMovie = async () => {
      try {
        setIsLoading(true)
        setError('')
        setMovie(await getMovie(id))
      } catch (requestError) {
        setError(requestError.response?.data?.message || 'Movie details are unavailable.')
      } finally {
        setIsLoading(false)
      }
    }

    loadMovie()
  }, [id])

  if (isLoading) return <p className="route-status">Loading movie details...</p>
  if (error) return <section className="detail-page"><p className="form-error" role="alert">{error}</p><Link className="text-link" to="/movies">Back to movies</Link></section>
  if (!movie) return null

  return (
    <section className="detail-page">
      <Link className="back-link" to="/movies">← Back to movies</Link>
      <div className="detail-layout">
        <div className="detail-poster movie-poster">
          {movie.poster ? (
            <img
              src={movie.poster}
              alt={`${movie.title} poster`}
              onError={(event) => {
                event.currentTarget.style.display = 'none'
                event.currentTarget.parentElement.classList.add('poster-fallback-visible')
              }}
            />
          ) : null}
          <div className={`poster-fallback ${movie.poster ? 'poster-fallback-hidden' : 'poster-fallback-visible'}`}>
            {movie.title?.slice(0, 1).toUpperCase() || 'M'}
          </div>
        </div>
        <div className="detail-copy">
          <p className="eyebrow">{(movie.status || 'upcoming').replace('_', ' ')}</p>
          <h1>{movie.title}</h1>
          <p className="movie-meta">{movie.genre} / {movie.language} / {movie.duration} min</p>
          <p className="detail-description">{movie.description}</p>
          <p className="release-date">Released {new Date(movie.releaseDate).toLocaleDateString()}</p>
          <div className="detail-facts">
            <div><span>Genre</span><strong>{movie.genre}</strong></div>
            <div><span>Language</span><strong>{movie.language}</strong></div>
            <div><span>Duration</span><strong>{movie.duration} min</strong></div>
          </div>
          <div className="showtime-panel">
            <p className="section-label">Available showtimes</p>
            <div className="show-list">
              {showtimes.map((show) => (
                <span className="show-chip" key={show}>{show}</span>
              ))}
            </div>
          </div>
          <button className="form-button detail-button" type="button" onClick={() => navigate(`/bookings?movieId=${movie._id}`)}>Book tickets</button>
        </div>
      </div>
    </section>
  )
}

export default MovieDetails
