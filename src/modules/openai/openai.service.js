const OpenAI = require('openai/index.js');
const { config } = require('../../config');
const logger = require('../../shared/logger');
const PromptBuilder = require('./prompts/builders');

class OpenAIService {
  constructor() {
    this.openai = new OpenAI({
      apiKey: config.OPENAI_API_KEY,
    });
  }

  async generateLesson(userProfile, curriculum) {
    const builder = new PromptBuilder(userProfile, curriculum);
    let userPrompt;

    switch (curriculum.lessonType) {
      case 'saturday':
        userPrompt = builder.buildSaturdayPrompt();
        break;
      case 'sunday':
        userPrompt = builder.buildSundayPrompt();
        break;
      default:
        userPrompt = builder.buildDailyPrompt();
    }

    try {
      const response = await this.openai.chat.completions.create({
        model: config.OPENAI_MODEL,
        messages: [
          { role: 'system', content: builder.getSystemRole() },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.7,
      });

      return response.choices[0].message.content;
    } catch (error) {
      logger.error('OpenAI Generation Error:', error);
      throw error;
    }
  }
}

module.exports = new OpenAIService();
