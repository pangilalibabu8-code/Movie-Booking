const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const Movie = require('../models/Movie');

let memoryServer;

const seedInMemoryMovies = async () => {
  if (await Movie.exists({})) {
    return;
  }

  await Movie.insertMany([
    {
      title: 'Midnight Signal',
      description: 'A late-night radio host follows a mysterious transmission across the city.',
      genre: 'Mystery',
      language: 'English',
      duration: 112,
      releaseDate: '2026-10-02',
      status: 'now_showing'
    },
    {
      title: 'Paper Satellites',
      description: 'Two childhood friends reconnect while building an unlikely community project.',
      genre: 'Drama',
      language: 'English',
      duration: 104,
      releaseDate: '2026-09-18',
      status: 'now_showing'
    },
    {
      title: 'The Last Orchard',
      description: 'A young caretaker works to save a family orchard and the stories held within it.',
      genre: 'Adventure',
      language: 'English',
      duration: 121,
      releaseDate: '2026-08-21',
      status: 'now_showing'
    }
  ]);
  console.log('Demo movies added to the in-memory database');
};

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/movie_ticket_booking';
    await mongoose.connect(mongoUri);
    console.log('MongoDB connected');
  } catch (error) {
    console.warn(`MongoDB connection error: ${error.message}. Falling back to in-memory MongoDB.`);

    try {
      memoryServer = await MongoMemoryServer.create();
      await mongoose.connect(memoryServer.getUri());
      console.log('MongoDB connected using in-memory server');
      await seedInMemoryMovies();
    } catch (fallbackError) {
      console.error(`MongoDB fallback connection error: ${fallbackError.message}`);
      process.exit(1);
    }
  }
};

module.exports = connectDB;
