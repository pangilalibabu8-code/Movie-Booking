const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Movie = require('../models/Movie');

const populateBooking = (query) => query.populate('movie').populate('user', '-password');

const normalizeSeats = (seats) => {
  if (!Array.isArray(seats)) {
    return null;
  }

  const normalizedSeats = seats.map((seat) => (
    typeof seat === 'string' ? seat.trim().toUpperCase() : ''
  ));

  if (normalizedSeats.some((seat) => !seat)) {
    return null;
  }

  return normalizedSeats;
};

const hasDuplicateSeats = (seats) => new Set(seats).size !== seats.length;

const getConflictingSeats = async (movieId, show, seats, excludedBookingId = null) => {
  const query = {
    movie: movieId,
    show,
    status: 'confirmed',
    seats: { $in: seats }
  };

  if (excludedBookingId) {
    query._id = { $ne: excludedBookingId };
  }

  const bookings = await Booking.find(query).select('seats');
  return [...new Set(bookings.flatMap((booking) => booking.seats.filter((seat) => seats.includes(seat))))];
};

const validateObjectId = (id) => mongoose.isValidObjectId(id);

const getSeatAvailability = async (req, res) => {
  try {
    const { movieId, show } = req.params;

    if (!validateObjectId(movieId)) {
      return res.status(400).json({ message: 'Invalid movie ID' });
    }

    if (!show || !show.trim()) {
      return res.status(400).json({ message: 'Show is required' });
    }

    const movie = await Movie.findById(movieId).select('_id');

    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    const bookings = await Booking.find({
      movie: movieId,
      show: show.trim(),
      status: 'confirmed'
    }).select('seats');

    const seats = [...new Set(bookings.flatMap((booking) => booking.seats))];

    return res.json({ movieId, show: show.trim(), seats });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch seat availability' });
  }
};

const getBookingStats = async (req, res) => {
  try {
    const [totalBookings, confirmedBookings, cancelledBookings, revenueResult] = await Promise.all([
      Booking.countDocuments(),
      Booking.countDocuments({ status: 'confirmed' }),
      Booking.countDocuments({ status: 'cancelled' }),
      Booking.aggregate([
        { $match: { status: 'confirmed' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ])
    ]);

    return res.json({
      totalBookings,
      confirmedBookings,
      cancelledBookings,
      totalConfirmedRevenue: revenueResult[0]?.total || 0
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch booking statistics' });
  }
};

const createBooking = async (req, res) => {
  try {
    const { movie, show, seats, totalAmount } = req.body;

    if (!movie || !validateObjectId(movie)) {
      return res.status(400).json({ message: 'A valid movie ID is required' });
    }

    if (!show || typeof show !== 'string' || !show.trim()) {
      return res.status(400).json({ message: 'Show is required' });
    }

    const normalizedSeats = normalizeSeats(seats);

    if (!normalizedSeats || normalizedSeats.length === 0) {
      return res.status(400).json({ message: 'At least one valid seat is required' });
    }

    if (hasDuplicateSeats(normalizedSeats)) {
      return res.status(400).json({ message: 'Duplicate seats are not allowed' });
    }

    if (totalAmount === undefined || !Number.isFinite(Number(totalAmount)) || Number(totalAmount) < 0) {
      return res.status(400).json({ message: 'totalAmount must be a non-negative number' });
    }

    const movieRecord = await Movie.findById(movie);

    if (!movieRecord) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    const normalizedShow = show.trim();
    const conflictingSeats = await getConflictingSeats(movie, normalizedShow, normalizedSeats);

    if (conflictingSeats.length > 0) {
      return res.status(409).json({
        message: 'One or more seats are already booked',
        seats: conflictingSeats
      });
    }

    const booking = await Booking.create({
      user: req.user._id,
      movie,
      show: normalizedShow,
      seats: normalizedSeats,
      totalAmount: Number(totalAmount),
      status: 'confirmed'
    });

    return res.status(201).json(await populateBooking(Booking.findById(booking._id)));
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: 'Invalid booking data' });
    }

    return res.status(500).json({ message: 'Booking creation failed' });
  }
};

const getBookings = async (req, res) => {
  try {
    const bookings = await populateBooking(
      Booking.find({ user: req.user._id }).sort({ createdAt: -1 })
    );

    return res.json(bookings);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch bookings' });
  }
};

const getBookingById = async (req, res) => {
  try {
    if (!validateObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid booking ID' });
    }

    const booking = await populateBooking(
      Booking.findOne({ _id: req.params.id, user: req.user._id })
    );

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    return res.json(booking);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch booking' });
  }
};

const updateBooking = async (req, res) => {
  try {
    if (!validateObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid booking ID' });
    }

    const booking = await Booking.findOne({ _id: req.params.id, user: req.user._id });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'Cancelled bookings cannot be updated' });
    }

    const { show, seats, totalAmount } = req.body;
    const nextShow = show === undefined ? booking.show : show;
    const nextSeats = seats === undefined ? booking.seats : normalizeSeats(seats);
    const nextTotalAmount = totalAmount === undefined ? booking.totalAmount : Number(totalAmount);

    if (!nextShow || typeof nextShow !== 'string' || !nextShow.trim()) {
      return res.status(400).json({ message: 'Show is required' });
    }

    if (!nextSeats || nextSeats.length === 0) {
      return res.status(400).json({ message: 'At least one valid seat is required' });
    }

    if (hasDuplicateSeats(nextSeats)) {
      return res.status(400).json({ message: 'Duplicate seats are not allowed' });
    }

    if (!Number.isFinite(nextTotalAmount) || nextTotalAmount < 0) {
      return res.status(400).json({ message: 'totalAmount must be a non-negative number' });
    }

    const normalizedShow = nextShow.trim();
    const conflictingSeats = await getConflictingSeats(
      booking.movie,
      normalizedShow,
      nextSeats,
      booking._id
    );

    if (conflictingSeats.length > 0) {
      return res.status(409).json({
        message: 'One or more seats are already booked',
        seats: conflictingSeats
      });
    }

    booking.show = normalizedShow;
    booking.seats = nextSeats;
    booking.totalAmount = nextTotalAmount;
    await booking.save();

    return res.json(await populateBooking(Booking.findById(booking._id)));
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: 'Invalid booking data' });
    }

    return res.status(500).json({ message: 'Booking update failed' });
  }
};

const cancelBooking = async (req, res) => {
  try {
    if (!validateObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid booking ID' });
    }

    const booking = await Booking.findOne({ _id: req.params.id, user: req.user._id });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'Booking is already cancelled' });
    }

    booking.status = 'cancelled';
    await booking.save();

    return res.json({ message: 'Booking cancelled successfully', booking });
  } catch (error) {
    return res.status(500).json({ message: 'Booking cancellation failed' });
  }
};

module.exports = {
  createBooking,
  getBookings,
  getBookingById,
  updateBooking,
  cancelBooking,
  getSeatAvailability,
  getBookingStats
};
