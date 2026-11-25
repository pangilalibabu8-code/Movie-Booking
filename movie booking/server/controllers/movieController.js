const mongoose = require('mongoose');
const Movie = require('../models/Movie');

const movieFields = ['title', 'description', 'genre', 'language', 'duration', 'releaseDate', 'poster', 'status'];
const movieStatuses = ['upcoming', 'now_showing', 'ended'];

const validateMovieData = (data, isPartial = false) => {
  const errors = [];
  const requiredFields = ['title', 'description', 'genre', 'language', 'duration', 'releaseDate'];

  if (!isPartial) {
    for (const field of requiredFields) {
      if (data[field] === undefined || data[field] === null || data[field] === '') {
        errors.push(`${field} is required`);
      }
    }
  }

  for (const field of ['title', 'description', 'genre', 'language']) {
    if (data[field] !== undefined && (typeof data[field] !== 'string' || !data[field].trim())) {
      errors.push(`${field} must be a non-empty string`);
    }
  }

  if (data.duration !== undefined && (!Number.isFinite(Number(data.duration)) || Number(data.duration) < 1)) {
    errors.push('duration must be a positive number');
  }

  if (data.releaseDate !== undefined && Number.isNaN(Date.parse(data.releaseDate))) {
    errors.push('releaseDate must be a valid date');
  }

  if (data.status !== undefined && !movieStatuses.includes(data.status)) {
    errors.push(`status must be one of: ${movieStatuses.join(', ')}`);
  }

  return errors;
};

const getMoviePayload = (data) => {
  const payload = {};

  for (const field of movieFields) {
    if (data[field] !== undefined) {
      payload[field] = typeof data[field] === 'string' && field !== 'poster'
        ? data[field].trim()
        : data[field];
    }
  }

  if (payload.duration !== undefined) {
    payload.duration = Number(payload.duration);
  }

  return payload;
};

const handleMovieError = (res, error) => {
  if (error.name === 'ValidationError') {
    return res.status(400).json({ message: 'Invalid movie data', errors: Object.values(error.errors).map((item) => item.message) });
  }

  return res.status(500).json({ message: 'Movie operation failed' });
};

const createMovie = async (req, res) => {
  try {
    const errors = validateMovieData(req.body);

    if (errors.length > 0) {
      return res.status(400).json({ message: 'Invalid movie data', errors });
    }

    const movie = await Movie.create(getMoviePayload(req.body));
    return res.status(201).json(movie);
  } catch (error) {
    return handleMovieError(res, error);
  }
};

const getMovies = async (req, res) => {
  try {
    const movies = await Movie.find().sort({ releaseDate: 1, createdAt: -1 });
    return res.json(movies);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch movies' });
  }
};

const searchMovies = async (req, res) => {
  try {
    const query = typeof req.query.q === 'string' ? req.query.q.trim() : '';

    if (!query) {
      return res.status(400).json({ message: 'Search query q is required' });
    }

    const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const movies = await Movie.find({
      $or: [
        { title: { $regex: escapedQuery, $options: 'i' } },
        { description: { $regex: escapedQuery, $options: 'i' } },
        { genre: { $regex: escapedQuery, $options: 'i' } },
        { language: { $regex: escapedQuery, $options: 'i' } }
      ]
    }).sort({ releaseDate: 1, createdAt: -1 });

    return res.json(movies);
  } catch (error) {
    return res.status(500).json({ message: 'Movie search failed' });
  }
};

const getMovieById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid movie ID' });
    }

    const movie = await Movie.findById(req.params.id);

    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    return res.json(movie);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch movie' });
  }
};

const updateMovie = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid movie ID' });
    }

    const payload = getMoviePayload(req.body);

    if (Object.keys(payload).length === 0) {
      return res.status(400).json({ message: 'At least one movie field is required' });
    }

    const errors = validateMovieData(payload, true);

    if (errors.length > 0) {
      return res.status(400).json({ message: 'Invalid movie data', errors });
    }

    const movie = await Movie.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true
    });

    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    return res.json(movie);
  } catch (error) {
    return handleMovieError(res, error);
  }
};

const deleteMovie = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid movie ID' });
    }

    const movie = await Movie.findByIdAndDelete(req.params.id);

    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    return res.json({ message: 'Movie deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete movie' });
  }
};

module.exports = {
  createMovie,
  getMovies,
  searchMovies,
  getMovieById,
  updateMovie,
  deleteMovie
};
