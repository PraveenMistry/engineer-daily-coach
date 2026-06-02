const cron = require('node-cron');
const logger = require('../../shared/logger');
const UserProfile = require('../../database/models/UserProfile');
const Progress = require('../../database/models/Progress');
const curriculumService = require('../curriculum/curriculum.service');
const personalizationEngine = require('../users/personalization.service');
const llmService = require('../openai/llm.service');
const telegramService = require('../telegram/telegram.service');

class SchedulerService {
  init() {
    // Schedule for 18:00 (6:00 PM) IST
    cron.schedule('00 18 * * *', async () => {
      logger.info('🕒 Running Daily Lesson Delivery Job...');
      await this.runDailyTask();
    }, {
      scheduled: true,
      timezone: "Asia/Kolkata"
    });
    
    logger.info('⏰ Scheduler initialized for 18:00 IST');
  }

  async runDailyTask() {
    try {
      const users = await UserProfile.find({});
      
      for (const user of users) {
        let progress = await Progress.findOne({ userId: user._id });
        if (!progress) {
          progress = await Progress.create({ userId: user._id, currentDay: 1 });
        }

        let curriculum = await curriculumService.getLessonForDay(progress.currentDay);
        
        // Personalize based on user profile
        curriculum = await personalizationEngine.personalizeCurriculum(user, curriculum);

        const lessonContent = await llmService.generateLesson(user, curriculum);
        
        await telegramService.sendLesson(user.telegramId, lessonContent);
        
        // Update progress
        progress.currentDay += 1;
        progress.lastLessonSent = new Date();
        progress.completedLessons.push(curriculum.day);
        await progress.save();
      }
      
      logger.info('✅ Daily task completed for all users');
    } catch (error) {
      logger.error('❌ Error in daily task:', error);
    }
  }
}

module.exports = new SchedulerService();
