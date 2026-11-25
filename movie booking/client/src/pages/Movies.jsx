import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import MovieCard from '../components/MovieCard'
import { getMovies, searchMovies } from '../services/movieService'

function Movies() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [movies, setMovies] = useState([])
  const [query, setQuery] = useState(searchParams.get('query') || '')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadMovies = async () => {
      try {
        setIsLoading(true)
        setError('')
        const nextQuery = searchParams.get('query') || ''
        setQuery(nextQuery)
        setMovies(nextQuery ? await searchMovies(nextQuery) : await getMovies())
      } catch {
        setError('We could not load the movie catalog.')
      } finally {
        setIsLoading(false)
      }
    }

    loadMovies()
  }, [searchParams])

  const handleSearch = async (event) => {
    event.preventDefault()
    const trimmedQuery = query.trim()

    setSearchParams(trimmedQuery ? { query: trimmedQuery } : {})

    try {
      setIsLoading(true)
      setError('')
      setMovies(trimmedQuery ? await searchMovies(trimmedQuery) : await getMovies())
    } catch {
      setError('Search is unavailable right now.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <section className="catalog-page">
      <div className="catalog-heading">
        <div>
          <p className="eyebrow">Now showing</p>
          <h1>Find your next film.</h1>
        </div>
        <form className="search-form" onSubmit={handleSearch}>
          <label className="sr-only" htmlFor="movie-search">Search movies</label>
          <input id="movie-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search title, genre, language" />
          <button type="submit" aria-label="Search movies">Search</button>
        </form>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      {isLoading ? <p className="route-status">Loading the programme...</p> : movies.length === 0 ? <p className="empty-state">No movies match that search.</p> : <div className="movie-grid">{movies.map((movie) => <MovieCard key={movie._id} movie={movie} />)}</div>}
    </section>
  )
}

export default Movies
