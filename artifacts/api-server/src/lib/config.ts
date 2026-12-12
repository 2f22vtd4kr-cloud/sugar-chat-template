const required = (key: string): string => {
  const val = process.env[key];
  if (!val) throw new Error(`Missing required environment variable: ${key}`);
  return val;
};

const groqApiKey = process.env["GROQ_API_KEY"];

export const config = {
  telegramBotToken: required("TELEGRAM_BOT_TOKEN"),
  telegramBotUsername: process.env["TELEGRAM_BOT_USERNAME"],
  llmApiKey: groqApiKey ?? process.env["LLM_API_KEY"] ?? process.env["OPENROUTER_API_KEY"] ?? required("OPENROUTER_API_KEY"),
  llmBaseUrl: process.env["LLM_BASE_URL"] ?? process.env["OPENROUTER_BASE_URL"] ?? (groqApiKey ? "https://api.groq.com/openai/v1" : "https://openrouter.ai/api/v1"),
  llmModel: process.env["LLM_MODEL"] ?? process.env["OPENROUTER_MODEL"] ?? (groqApiKey ? "openai/gpt-oss-120b" : "openrouter/auto"),
  llmMaxTokens: Math.min(1200, Math.max(128, Number(process.env["LLM_MAX_TOKENS"] ?? 500) || 500)),
  adminPass: required("ADMIN_PASS"),
  databaseUrl: required("DATABASE_URL"),
  nodeEnv: process.env["NODE_ENV"] ?? "development",
  miniAppUrl: process.env["MINI_APP_URL"] ?? "https://sugar-chat-template--levovychveniamy.replit.app",
};
