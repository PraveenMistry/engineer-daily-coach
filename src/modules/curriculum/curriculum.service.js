const Curriculum = require('../../database/models/Curriculum');
const logger = require('../../shared/logger');

class CurriculumService {
  async getLessonForDay(day) {
    try {
      let curriculum = await Curriculum.findOne({ day });
      
      if (!curriculum) {
        // Fallback or dynamic generation of curriculum entry could happen here
        logger.warn(`No curriculum found for day ${day}`);
        return this.getDefaultCurriculum(day);
      }
      
      return curriculum;
    } catch (error) {
      logger.error('Error fetching curriculum:', error);
      throw error;
    }
  }

  getDefaultCurriculum(day) {
    const dayOfWeek = (new Date()).getDay(); // 0 is Sunday, 6 is Saturday
    let type = 'weekday';
    if (dayOfWeek === 6) type = 'saturday';
    if (dayOfWeek === 0) type = 'sunday';

    return {
      day,
      dsaTopic: 'Dynamic Programming',
      systemDesignTopic: 'Microservices Architecture',
      aiTopic: 'Large Language Models',
      lessonType: type
    };
  }
}

module.exports = new CurriculumService();
