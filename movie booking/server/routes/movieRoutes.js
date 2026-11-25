const express = require('express');
const {
  createMovie,
  deleteMovie,
  getMovieById,
  getMovies,
  searchMovies,
  updateMovie
} = require('../controllers/movieController');
const adminOnly = require('../middleware/adminMiddleware');
const protect = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/search', searchMovies);
router.get('/', getMovies);
router.get('/:id', getMovieById);
router.post('/', protect, adminOnly, createMovie);
router.put('/:id', protect, adminOnly, updateMovie);
router.delete('/:id', protect, adminOnly, deleteMovie);

module.exports = router;
