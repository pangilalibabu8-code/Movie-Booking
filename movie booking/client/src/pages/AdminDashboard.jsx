import { useEffect, useState } from 'react'
import MovieCard from '../components/MovieCard'
import { createMovie, deleteMovie, getMovies, updateMovie } from '../services/movieService'
import { getBookingStats, getUsers } from '../services/adminService'

const emptyMovie = {
  title: '',
  description: '',
  genre: '',
  language: '',
  duration: '',
  releaseDate: '',
  poster: '',
  status: 'upcoming',
}

function AdminDashboard() {
  const [movies, setMovies] = useState(null)
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState(null)
  const [form, setForm] = useState(emptyMovie)
  const [editingId, setEditingId] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadMovies = async () => {
      try {
        const [movieData, statsData, userData] = await Promise.all([getMovies(), getBookingStats(), getUsers()])
        setMovies(movieData)
        setStats(statsData)
        setUsers(userData)
      } catch {
        setMovies([])
        setError('Could not load movies.')
      }
    }

    loadMovies()
  }, [])

  const handleChange = (event) => {
    setForm((currentForm) => ({ ...currentForm, [event.target.name]: event.target.value }))
  }

  const resetForm = () => {
    setForm(emptyMovie)
    setEditingId(null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    try {
      setIsSaving(true)
      const payload = { ...form, duration: Number(form.duration) }
      if (editingId) {
        await updateMovie(editingId, payload)
      } else {
        await createMovie(payload)
      }
      resetForm()
      setMovies(await getMovies())
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not save the movie.')
    } finally {
      setIsSaving(false)
    }
  }

  const beginEdit = (movie) => {
    setEditingId(movie._id)
    setForm({
      title: movie.title,
      description: movie.description,
      genre: movie.genre,
      language: movie.language,
      duration: movie.duration,
      releaseDate: movie.releaseDate.slice(0, 10),
      poster: movie.poster || '',
      status: movie.status,
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (movieId) => {
    if (!window.confirm('Delete this movie?')) return

    try {
      setError('')
      await deleteMovie(movieId)
      setMovies(await getMovies())
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not delete the movie.')
    }
  }

  return (
    <section className="admin-page">
      <div className="catalog-heading">
        <div>
          <p className="eyebrow">Operations</p>
          <h1>Movie desk.</h1>
        </div>
        <p className="admin-caption">Create, edit, and retire films from the public catalogue.</p>
      </div>
      {stats && <div className="stats-grid"><div><span>Total bookings</span><strong>{stats.totalBookings}</strong></div><div><span>Confirmed</span><strong>{stats.confirmedBookings}</strong></div><div><span>Cancelled</span><strong>{stats.cancelledBookings}</strong></div><div><span>Revenue</span><strong>₹{stats.totalConfirmedRevenue}</strong></div></div>}
      <form className="admin-form" onSubmit={handleSubmit}>
        <div className="form-section-heading">
          <h2>{editingId ? 'Edit movie' : 'Add a movie'}</h2>
          {editingId && <button className="text-button" type="button" onClick={resetForm}>Cancel edit</button>}
        </div>
        <div className="admin-form-grid">
          <label>Title<input name="title" value={form.title} onChange={handleChange} required /></label>
          <label>Genre<input name="genre" value={form.genre} onChange={handleChange} required /></label>
          <label>Language<input name="language" value={form.language} onChange={handleChange} required /></label>
          <label>Duration (minutes)<input name="duration" type="number" min="1" value={form.duration} onChange={handleChange} required /></label>
          <label>Release date<input name="releaseDate" type="date" value={form.releaseDate} onChange={handleChange} required /></label>
          <label>Status<select name="status" value={form.status} onChange={handleChange}><option value="upcoming">Upcoming</option><option value="now_showing">Now showing</option><option value="ended">Ended</option></select></label>
          <label className="wide-field">Poster URL<input name="poster" type="url" value={form.poster} onChange={handleChange} placeholder="https://..." /></label>
          <label className="wide-field">Description<textarea name="description" rows="4" value={form.description} onChange={handleChange} required /></label>
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="form-button" type="submit" disabled={isSaving}>{isSaving ? 'Saving...' : editingId ? 'Save changes' : 'Add movie'}</button>
      </form>
      <div className="admin-list-heading"><h2>Catalogue</h2><span>{movies?.length || 0} movies</span></div>
      {movies === null ? <p className="route-status">Loading catalogue...</p> : <div className="admin-movie-grid">{movies.map((movie) => <div className="admin-movie-item" key={movie._id}><MovieCard movie={movie} /><div className="admin-actions"><button className="text-button" type="button" onClick={() => beginEdit(movie)}>Edit</button><button className="text-button danger-button" type="button" onClick={() => handleDelete(movie._id)}>Delete</button></div></div>)}</div>}
      {users && <div className="user-list"><div className="admin-list-heading"><h2>Users</h2><span>{users.length} accounts</span></div>{users.map((listedUser) => <div className="user-row" key={listedUser._id}><span>{listedUser.name}</span><span>{listedUser.email}</span><strong>{listedUser.role}</strong></div>)}</div>}
    </section>
  )
}

export default AdminDashboard
