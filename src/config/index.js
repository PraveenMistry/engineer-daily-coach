require('dotenv').config();
const { z } = require('zod');

const envSchema = z.object({
  PORT: z.string().default('3000'),
  MONGODB_URI: z.string(),
  OPENAI_API_KEY: z.string().optional(),
  GEMINI_API_KEY: z.string().optional(),
  GROQ_API_KEY: z.string().optional(),
  GEMINI_MODEL: z.string().default('gemini-pro'),
  GEMINI_API_VERSION: z.string().default('v1'),
  AI_PROVIDER: z.enum(['openai', 'gemini', 'groq']).default('openai'),
  OPENAI_MODEL: z.string().default('gpt-4o-mini'),
  GROQ_MODEL: z.string().default('llama-3.3-70b-versatile'),
  TELEGRAM_BOT_TOKEN: z.string(),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment variables:', JSON.stringify(parsed.error.format(), null, 2));
  process.exit(1);
}

module.exports = {
  config: parsed.data,
};
