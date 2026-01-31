const mongoose = require('mongoose');

const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/Demo_kec';
const options = {
  // keep default but allow faster detection
  connectTimeoutMS: 10000,
};

// Attempt to connect with retries; if DB is unavailable we'll keep retrying in background
async function connectWithRetry(retries = 5, delayMs = 5000) {
  try {
    await mongoose.connect(uri, options);
    console.log('MongoDB connected successfully');
  } catch (err) {
    console.error(`MongoDB connection failed: ${err && err.message ? err.message : err}`);
    if (retries > 0) {
      console.log(`Retrying MongoDB connection in ${delayMs / 1000}s... (${retries - 1} retries left)`);
      setTimeout(() => connectWithRetry(retries - 1, Math.min(delayMs * 2, 30000)), delayMs);
    } else {
      console.error('All MongoDB connection retries exhausted. The app will continue running but DB functionality will be unavailable.');
      console.warn('Ensure MongoDB is running locally or set MONGO_URI in your .env to a reachable MongoDB instance.');
    }
  }
}

connectWithRetry();

mongoose.connection.on('disconnected', () => {
  console.warn('MongoDB disconnected. The app will attempt to reconnect automatically.');
});

mongoose.connection.on('error', (err) => {
  console.error('MongoDB connection error:', err && err.message ? err.message : err);
});

module.exports = mongoose;