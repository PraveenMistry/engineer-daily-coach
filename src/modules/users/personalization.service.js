const logger = require('../../shared/logger');

class PersonalizationEngine {
  async personalizeCurriculum(user, curriculum) {
    logger.info(`Personalizing curriculum for user ${user.telegramId}`);
    
    const personalized = { ...curriculum };

    // Example logic: If the user is weak in certain topics, 
    // we could prioritize them if they aren't already in the daily plan.
    if (user.weakTopics && user.weakTopics.length > 0) {
      // If today is a weekday and we have weak topics, maybe swap one
      if (curriculum.lessonType === 'weekday') {
        // Simple logic: if 'Dynamic Programming' is a weak topic, 
        // ensure it's the DSA topic if not already
        if (user.weakTopics.includes('DP') || user.weakTopics.includes('Dynamic Programming')) {
           personalized.dsaTopic = 'Dynamic Programming (Advanced Patterns)';
        }
      }
    }

    return personalized;
  }
}

module.exports = new PersonalizationEngine();
