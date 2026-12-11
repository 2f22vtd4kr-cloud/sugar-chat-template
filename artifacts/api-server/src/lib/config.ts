const required = (key: string): string => {
  const val = process.env[key];
  if (!val) throw new Error(`Missing required environment variable: ${key}`);
  return val;
};

export const config = {
  telegramBotToken: required("TELEGRAM_BOT_TOKEN"),
  telegramBotUsername: required("TELEGRAM_BOT_USERNAME"),
  // Any OpenAI-compatible inference server can be used: Groq, OpenRouter, or a
  // self-hosted Weightless/vLLM endpoint. Legacy OpenRouter names remain supported.
  llmApiKey: process.env["LLM_API_KEY"] ?? process.env["OPENROUTER_API_KEY"] ?? required("OPENROUTER_API_KEY"),
  llmBaseUrl: process.env["LLM_BASE_URL"] ?? process.env["OPENROUTER_BASE_URL"] ?? "https://openrouter.ai/api/v1",
  llmModel: process.env["LLM_MODEL"] ?? process.env["OPENROUTER_MODEL"] ?? "openrouter/auto",
  llmMaxTokens: Math.min(1200, Math.max(128, Number(process.env["LLM_MAX_TOKENS"] ?? 500) || 500)),
  adminPass: required("ADMIN_PASS"),
  databaseUrl: required("DATABASE_URL"),
  nodeEnv: process.env["NODE_ENV"] ?? "development",
  miniAppUrl: process.env["MINI_APP_URL"] ?? "https://sugar-chat-template--levovychveniamy.replit.app",
};
