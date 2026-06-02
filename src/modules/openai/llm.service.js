const { config } = require('../../config');
const openaiService = require('./openai.service');
const geminiService = require('./gemini.service');
const groqService = require('./groq.service');
const logger = require('../../shared/logger');

class LLMService {
  async generateLesson(userProfile, curriculum) {
    const provider = config.AI_PROVIDER;

    logger.info(`Using AI Provider: ${provider}`);

    try {
      return await this._callProvider(provider, userProfile, curriculum);
    } catch (error) {
      logger.warn(`Primary provider ${provider} failed. Attempting fallback chain...`);
      
      // Fallback Chain: If one fails, try others in order
      const fallbacks = ['groq', 'gemini', 'openai'].filter(p => p !== provider);
      
      for (const fallback of fallbacks) {
        if (this._isConfigured(fallback)) {
          try {
            logger.info(`Falling back to: ${fallback}`);
            return await this._callProvider(fallback, userProfile, curriculum);
          } catch (e) {
            logger.warn(`Fallback to ${fallback} also failed.`);
          }
        }
      }
      
      throw error;
    }
  }

  async _callProvider(provider, userProfile, curriculum) {
    switch (provider) {
      case 'gemini':
        return await geminiService.generateLesson(userProfile, curriculum);
      case 'groq':
        return await groqService.generateLesson(userProfile, curriculum);
      default:
        return await openaiService.generateLesson(userProfile, curriculum);
    }
  }

  _isConfigured(provider) {
    switch (provider) {
      case 'gemini': return !!config.GEMINI_API_KEY;
      case 'groq': return !!config.GROQ_API_KEY;
      case 'openai': return !!config.OPENAI_API_KEY;
      default: return false;
    }
  }
}

module.exports = new LLMService();
