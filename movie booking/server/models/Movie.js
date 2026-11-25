const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true,
      trim: true
    },
    genre: {
      type: String,
      required: true,
      trim: true
    },
    language: {
      type: String,
      required: true,
      trim: true
    },
    duration: {
      type: Number,
      required: true,
      min: 1
    },
    releaseDate: {
      type: Date,
      required: true
    },
    poster: {
      type: String,
      trim: true
    },
    status: {
      type: String,
      enum: ['upcoming', 'now_showing', 'ended'],
      default: 'upcoming'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Movie', movieSchema);
