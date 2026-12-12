import app from "./app.js";
import { logger } from "./lib/logger.js";
import { seedCompanions } from "./lib/seed.js";
import { startBot } from "./bot/engine.js";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error("PORT environment variable is required but was not provided.");
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

// Seed companion data on startup
seedCompanions().catch((err) => {
  logger.error({ err }, "Failed to seed companions");
});

// Keep the local API available without starting a competing Telegram long poller.
if (process.env["DISABLE_TELEGRAM_BOT"] === "true") {
  logger.info("Telegram bot startup disabled by DISABLE_TELEGRAM_BOT");
} else {
  startBot();
}

app.listen(port, "0.0.0.0", (err?: Error) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }
  logger.info({ port }, "Server listening");
});
