const OpenAI = require('openai/index.js');
const { config } = require('../../config');
const logger = require('../../shared/logger');
const PromptBuilder = require('./prompts/builders');

class GroqService {
  constructor() {
    if (config.GROQ_API_KEY) {
      this.client = new OpenAI({
        apiKey: config.GROQ_API_KEY,
        baseURL: 'https://api.groq.com/openai/v1',
      });
    }
  }

  async generateLesson(userProfile, curriculum) {
    if (!this.client) {
      throw new Error('GROQ_API_KEY is not configured');
    }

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
      const response = await this.client.chat.completions.create({
        model: config.GROQ_MODEL,
        messages: [
          { role: 'system', content: builder.getSystemRole() },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.7,
      });

      return response.choices[0].message.content;
    } catch (error) {
      logger.error('Groq Generation Error:', error);
      throw error;
    }
  }
}

module.exports = new GroqService();
