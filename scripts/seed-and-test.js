const mongoose = require('mongoose');
const { config } = require('../src/config');
const UserProfile = require('../src/database/models/UserProfile');
const schedulerService = require('../src/modules/scheduler/scheduler.service');
const logger = require('../src/shared/logger');

// Usage: TELEGRAM_ID=your_id node scripts/seed-and-test.js
const run = async () => {
  const telegramId = process.env.TELEGRAM_ID;
  if (!telegramId) {
    console.error('❌ Please provide TELEGRAM_ID environment variable.');
    process.exit(1);
  }

  try {
    await mongoose.connect(config.MONGODB_URI);
    logger.info('Connected to MongoDB');

    let user = await UserProfile.findOne({ telegramId });
    if (!user) {
      user = await UserProfile.create({
        telegramId,
        experience: 10,
        role: 'Engineering Lead',
        targetCompanies: ['Amazon', 'Uber'],
        weakTopics: ['DP', 'System Design'],
        strongTopics: ['Node.js'],
        dailyReadingTime: 20
      });
      logger.info('User seeded successfully');
    } else {
      logger.info('User already exists');
    }

    logger.info('🚀 Triggering a test run of the Daily Task...');
    await schedulerService.runDailyTask();
    logger.info('✅ Test run finished!');

    process.exit(0);
  } catch (error) {
    logger.error('Error during seed and test:', error);
    process.exit(1);
  }
};

run();
