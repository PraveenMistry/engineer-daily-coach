const { GoogleGenerativeAI } = require('@google/generative-ai');
const { config } = require('../../config');
const logger = require('../../shared/logger');
const PromptBuilder = require('./prompts/builders');

class GeminiService {
  constructor() {
    if (config.GEMINI_API_KEY) {
      this.genAI = new GoogleGenerativeAI(config.GEMINI_API_KEY);
      // We'll initialize the model on each request to ensure fresh config
    }
  }

  async generateLesson(userProfile, curriculum) {
    if (!this.genAI) {
      throw new Error('GEMINI_API_KEY is not configured');
    }

    const modelInstance = this.genAI.getGenerativeModel(
      { model: config.GEMINI_MODEL },
      { apiVersion: config.GEMINI_API_VERSION }
    );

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

    const fullPrompt = `${builder.getSystemRole()}\n\n${userPrompt}`;

    try {
      const result = await modelInstance.generateContent(fullPrompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      logger.error('Gemini Generation Error:', error);
      throw error;
    }
  }
}

module.exports = new GeminiService();
