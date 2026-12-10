type Level = "info" | "warn" | "error";

const sensitiveKey = /password|token|secret|cookie|authorization/i;

function write(level: Level, msg: string, fields?: Record<string, unknown>) {
  const errors = new WeakSet<Error>();
  const line = JSON.stringify(
    { ...fields, level, msg, time: new Date().toISOString() },
    (key, value: unknown) => {
      if (sensitiveKey.test(key)) return "[REDACTED]";
      if (value instanceof Error) {
        if (errors.has(value)) return "[Repeated Error]";
        errors.add(value);
        const { name, message, stack, cause } = value;
        return { name, message, stack, cause };
      }
      return value;
    },
  );
  process.stdout.write(line + "\n");
}

export const log = {
  info: (msg: string, fields?: Record<string, unknown>) => write("info", msg, fields),
  warn: (msg: string, fields?: Record<string, unknown>) => write("warn", msg, fields),
  error: (msg: string, fields?: Record<string, unknown>) => write("error", msg, fields),
};
