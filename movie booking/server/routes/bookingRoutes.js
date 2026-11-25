const express = require('express');
const {
  cancelBooking,
  createBooking,
  getBookingStats,
  getBookingById,
  getBookings,
  getSeatAvailability,
  updateBooking
} = require('../controllers/bookingController');
const adminOnly = require('../middleware/adminMiddleware');
const protect = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.post('/', createBooking);
router.get('/', getBookings);
router.get('/stats', adminOnly, getBookingStats);
router.get('/seats/:movieId/:show', getSeatAvailability);
router.get('/:id', getBookingById);
router.put('/:id', updateBooking);
router.delete('/:id', cancelBooking);

module.exports = router;
