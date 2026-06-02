const mongoose = require('mongoose');
const logger = require('../shared/logger');
const { config } = require('../config');

const connectDB = async () => {
  try {
    await mongoose.connect(config.MONGODB_URI);
    logger.info('✅ MongoDB Connected');
  } catch (err) {
    logger.error('❌ MongoDB Connection Error:', err);
    process.exit(1);
  }
};

module.exports = connectDB;
