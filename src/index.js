const connectDB = require('./database/connection');
const schedulerService = require('./modules/scheduler/scheduler.service');
const telegramService = require('./modules/telegram/telegram.service');
const logger = require('./shared/logger');
const app = require('./app');

/**
 * Lead Engineer Daily Coach (LEDC) Core Class
 */
class LEDC {
  /**
   * Initialize and start the coach
   * @param {Object} options - Configuration overrides (optional)
   */
  async start(options = {}) {
    logger.info('🚀 Initializing Lead Engineer Daily Coach...');
    
    // Connect to Database
    await connectDB();
    
    // Start Scheduler
    schedulerService.init();
    
    // Start Express Health Server
    const port = options.port || process.env.PORT || 3000;
    app.listen(port, () => {
      logger.info(`🌐 Health server active on port ${port}`);
    });

    logger.info('✅ LEDC is now running as a background service.');
  }
}

module.exports = new LEDC();
