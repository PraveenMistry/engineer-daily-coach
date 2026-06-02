const { Telegraf, session } = require('telegraf');
const { config } = require('../../config');
const logger = require('../../shared/logger');
const UserProfile = require('../../database/models/UserProfile');
const Progress = require('../../database/models/Progress');

class TelegramService {
  constructor() {
    this.bot = new Telegraf(config.TELEGRAM_BOT_TOKEN);
    this.bot.use(session());
    this._setupHandlers();
    this.bot.launch().then(() => {
      logger.info('🤖 Telegram Bot launched');
    });
  }

  _setupHandlers() {
    this.bot.start((ctx) => {
      ctx.reply('Welcome to Lead Engineer Daily Coach! 🚀\n\nUse /register to set up your personalized profile.');
    });

    this.bot.command('register', async (ctx) => {
      const telegramId = ctx.from.id.toString();
      const existingUser = await UserProfile.findOne({ telegramId });

      if (existingUser) {
        return ctx.reply('You are already registered! Use /profile to see your settings.');
      }

      ctx.session = { step: 'ASK_EXPERIENCE' };
      ctx.reply("Let's set up your profile! 🛠\n\nHow many years of experience do you have? (e.g., 10)");
    });

    this.bot.command('profile', async (ctx) => {
      const telegramId = ctx.from.id.toString();
      const user = await UserProfile.findOne({ telegramId });
      if (!user) return ctx.reply('No profile found. Use /register.');

      const profileMsg = `👤 *Your Profile*\n\n` +
        `• *Experience:* ${user.experience} years\n` +
        `• *Role:* ${user.role}\n` +
        `• *Targets:* ${user.targetCompanies.join(', ')}\n` +
        `• *Weak Topics:* ${user.weakTopics.join(', ')}\n` +
        `• *Strong Topics:* ${user.strongTopics.join(', ')}`;
      
      ctx.reply(profileMsg, { parse_mode: 'Markdown' });
    });

    this.bot.command('reset', async (ctx) => {
      const telegramId = ctx.from.id.toString();
      await UserProfile.deleteOne({ telegramId });
      ctx.session = null;
      ctx.reply('🗑 Your profile has been deleted. You can now use /register to start over.');
    });

    this.bot.on('text', async (ctx) => {
      if (!ctx.session || !ctx.session.step) return;

      const text = ctx.message.text;
      const telegramId = ctx.from.id.toString();

      try {
        switch (ctx.session.step) {
          case 'ASK_EXPERIENCE':
            ctx.session.experience = parseInt(text) || 10;
            ctx.session.step = 'ASK_ROLE';
            ctx.reply('What is your current role? (e.g., Backend Lead, Staff Engineer)');
            break;

          case 'ASK_ROLE':
            ctx.session.role = text;
            ctx.session.step = 'ASK_TARGETS';
            ctx.reply('Which companies are you targeting? (comma separated, e.g., Amazon, Google, Uber)');
            break;

          case 'ASK_TARGETS':
            ctx.session.targetCompanies = text.split(',').map(s => s.trim());
            ctx.session.step = 'ASK_WEAK_TOPICS';
            ctx.reply('🔍 Which topics do you find difficult? (Weak topics, e.g., DP, Redis, System Design)');
            break;

          case 'ASK_WEAK_TOPICS':
            ctx.session.weakTopics = text.split(',').map(s => s.trim());
            ctx.session.step = 'ASK_STRONG_TOPICS';
            ctx.reply('💪 Which topics are you confident in? (Strong topics, e.g., Node.js, SQL, AWS)');
            break;

          case 'ASK_STRONG_TOPICS':
            const strongTopics = text.split(',').map(s => s.trim());
            
            await UserProfile.create({
              telegramId,
              experience: ctx.session.experience,
              role: ctx.session.role,
              targetCompanies: ctx.session.targetCompanies,
              weakTopics: ctx.session.weakTopics,
              strongTopics: strongTopics,
              dailyReadingTime: 20
            });

            ctx.session = null;
            ctx.reply('✅ Profile complete! Your coaching is now fully personalized. Use /profile to view your settings.');
            break;
        }
      } catch (error) {
        logger.error('Registration Flow Error:', error);
        ctx.reply('❌ Something went wrong. Please try /register again.');
        ctx.session = null;
      }
    });

    this.bot.command('status', async (ctx) => {
      const telegramId = ctx.from.id.toString();
      const user = await UserProfile.findOne({ telegramId });
      if (!user) return ctx.reply('You are not registered. Use /register.');

      const progress = await Progress.findOne({ userId: user._id });
      ctx.reply(`📊 Progress: Day ${progress ? progress.currentDay : 1}`);
    });
  }

  async sendLesson(telegramId, content) {
    try {
      const chunks = this._splitMessage(content);
      for (const chunk of chunks) {
        await this.bot.telegram.sendMessage(telegramId, chunk, { parse_mode: 'Markdown' });
        // Small delay to ensure order and avoid rate limits
        await new Promise(resolve => setTimeout(resolve, 500));
      }
      logger.info(`✅ Lesson sent to ${telegramId} (${chunks.length} chunks)`);
    } catch (error) {
      logger.error(`❌ Error sending lesson to ${telegramId}:`, error);
      throw error;
    }
  }

  _splitMessage(text, limit = 4000) {
    const chunks = [];
    let currentChunk = '';

    const paragraphs = text.split('\n');

    for (const paragraph of paragraphs) {
      if ((currentChunk + paragraph).length < limit) {
        currentChunk += paragraph + '\n';
      } else {
        if (currentChunk) chunks.push(currentChunk.trim());
        currentChunk = paragraph + '\n';
      }
    }

    if (currentChunk) chunks.push(currentChunk.trim());
    return chunks;
  }

  async sendMessage(telegramId, text) {
    await this.bot.telegram.sendMessage(telegramId, text);
  }
}

module.exports = new TelegramService();
