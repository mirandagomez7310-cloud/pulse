type Level = "info" | "warn" | "error";

const sensitiveKey = /password|token|secret|cookie|authorization/i;

function write(level: Level, msg: string, fields?: Record<string, unknown>) {
  const line = JSON.stringify(
    { ...fields, level, msg, time: new Date().toISOString() },
    (key, value: unknown) => (sensitiveKey.test(key) ? "[REDACTED]" : value),
  );
  process.stdout.write(line + "\n");
}

export const log = {
  info: (msg: string, fields?: Record<string, unknown>) => write("info", msg, fields),
  warn: (msg: string, fields?: Record<string, unknown>) => write("warn", msg, fields),
  error: (msg: string, fields?: Record<string, unknown>) => write("error", msg, fields),
};
