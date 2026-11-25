import api from './api'

export const getMovies = async () => {
  const { data } = await api.get('/movies')
  return Array.isArray(data) ? data : []
}

export const searchMovies = async (query) => {
  const { data } = await api.get('/movies/search', { params: { q: query } })
  return Array.isArray(data) ? data : []
}

export const getMovie = async (movieId) => {
  const { data } = await api.get(`/movies/${movieId}`)
  return data
}

export const createMovie = async (movie) => {
  const { data } = await api.post('/movies', movie)
  return data
}

export const updateMovie = async (movieId, movie) => {
  const { data } = await api.put(`/movies/${movieId}`, movie)
  return data
}

export const deleteMovie = async (movieId) => {
  const { data } = await api.delete(`/movies/${movieId}`)
  return data
}
