const mongoose = require('mongoose');
const dns = require('dns');

/**
 * Connect to MongoDB Database
 */
const connectDB = async () => {
  try {
    // Configure reliable DNS servers for Atlas SRV record resolution
    if (process.env.MONGO_URI && process.env.MONGO_URI.startsWith('mongodb+srv')) {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
    }

    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected successfully: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
