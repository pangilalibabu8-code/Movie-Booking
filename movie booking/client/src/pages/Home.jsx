import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import MovieCard from '../components/MovieCard'
import { getMovies } from '../services/movieService'

function Home() {
  const [movies, setMovies] = useState(null)
  const [search, setSearch] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    const loadFeaturedMovies = async () => {
      try {
        setMovies(await getMovies())
      } catch {
        setMovies([])
      }
    }

    loadFeaturedMovies()
  }, [])

  const handleSearch = (event) => {
    event.preventDefault()
    const trimmedQuery = search.trim()

    if (!trimmedQuery) {
      navigate('/movies')
      return
    }

    navigate(`/movies?query=${encodeURIComponent(trimmedQuery)}`)
  }

  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="hero-copy">
          <p className="eyebrow">Cinepass • movie ticket booking</p>
          <h1>Find your next film.</h1>
          <p>Discover trending titles, browse cinema favourites, and book your perfect seat in minutes.</p>
          <form className="hero-search" onSubmit={handleSearch}>
            <label className="sr-only" htmlFor="hero-search">Search movies</label>
            <input
              id="hero-search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search title, genre, language..."
            />
            <button type="submit">Search</button>
          </form>
          <div className="hero-actions">
            <Link className="form-button hero-button" to="/movies">Browse movies</Link>
            <Link className="text-link subtle-link" to="/my-bookings">My bookings</Link>
          </div>
        </div>
        <div className="hero-visual" aria-hidden="true">
          <div className="hero-poster hero-poster-main">
            <span>NOW</span>
            <strong>SHOWING</strong>
          </div>
          <div className="hero-mini-card hero-mini-card-top">
            <span>Top pick</span>
            <strong>Action</strong>
          </div>
          <div className="hero-mini-card hero-mini-card-bottom">
            <span>Live seats</span>
            <strong>48 slots</strong>
          </div>
        </div>
      </section>
      <section className="home-programme">
        <div className="home-section-heading"><div><p className="eyebrow">Now showing</p><h2>Pick your next cinema escape.</h2></div><Link className="text-link" to="/movies">See all movies -&gt;</Link></div>
        {movies === null ? <p className="route-status">Loading the programme...</p> : movies.length ? <div className="movie-grid">{movies.map((movie) => <MovieCard key={movie._id} movie={movie} />)}</div> : <p className="empty-state">The programme is being updated.</p>}
      </section>
    </div>
  )
}

export default Home
