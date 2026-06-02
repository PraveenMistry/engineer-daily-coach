const app = require('./app');
const { config } = require('./config');
const connectDB = require('./database/connection');
const logger = require('./shared/logger');

const schedulerService = require('./modules/scheduler/scheduler.service');
// Telegram service is initialized upon require as it launches the bot in its constructor
require('./modules/telegram/telegram.service');

const startServer = async () => {
  await connectDB();
  
  // Start Scheduler
  schedulerService.init();
  
  const server = app.listen(config.PORT, () => {
    logger.info(`🚀 Server running in ${config.NODE_ENV} mode on port ${config.PORT}`);
  });

  process.on('unhandledRejection', (err) => {
    logger.error('Unhandled Rejection:', err);
    server.close(() => process.exit(1));
  });
};

startServer();
