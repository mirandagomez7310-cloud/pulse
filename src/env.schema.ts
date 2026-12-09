import { z } from "zod";

export const serverEnvSchema = z
  .object({
    DATABASE_URL: z.url(),
    REDIS_URL: z.url(),
    AUTH_SECRET: z.string().min(32),
    APP_URL: z.url().default("http://localhost:3000"),
    WORKER_CONCURRENCY: z.coerce.number().int().min(1).max(50).default(10),
    RETENTION_DAYS: z.coerce.number().int().min(7).max(365).default(90),
    MAIL_DRIVER: z.enum(["none", "resend"]).default("none"),
    RESEND_API_KEY: z.string().optional(),
  })
  .superRefine((env, ctx) => {
    if (env.MAIL_DRIVER === "resend" && !env.RESEND_API_KEY?.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["RESEND_API_KEY"],
        message: "Required when MAIL_DRIVER is resend",
      });
    }
  });

export function parseServerEnv(input: Record<string, string | undefined>) {
  const result = serverEnvSchema.safeParse(input);
  if (!result.success) {
    const keys = new Set(result.error.issues.map((issue) => issue.path.join(".")));
    throw new Error(`Invalid server environment variables: ${[...keys].join(", ")}`);
  }
  return result.data;
}
