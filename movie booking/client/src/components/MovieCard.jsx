import { Link } from 'react-router-dom'

function MovieCard({ movie }) {
  const normalizedStatus = (movie?.status || 'upcoming').replace('_', ' ')

  return (
    <article className="movie-card">
      <div className="movie-poster">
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
        <span className="movie-status">{normalizedStatus}</span>
      </div>
      <div className="movie-card-body">
        <div className="movie-card-top">
          <p className="movie-meta">{movie.genre} / {movie.language}</p>
          <p className="movie-duration">{movie.duration} min</p>
        </div>
        <h2>{movie.title}</h2>
        <Link className="text-link" to={`/movies/${movie._id}`}>View details <span aria-hidden="true">→</span></Link>
      </div>
    </article>
  )
}

export default MovieCard
