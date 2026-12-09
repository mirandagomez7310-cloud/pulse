import { log } from "../server/log";

// Keep the placeholder alive until the queue worker takes over in phase 3.
const keepAlive = setInterval(() => {}, 60_000);

function shutdown(signal: NodeJS.Signals) {
  clearInterval(keepAlive);
  log.info("worker stopped", { signal });
  process.exitCode = 0;
}

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
log.info("worker started");
