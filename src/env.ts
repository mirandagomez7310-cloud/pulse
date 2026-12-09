import "server-only";
import { parseServerEnv } from "./env.schema";

export { serverEnvSchema } from "./env.schema";

let env: ReturnType<typeof parseServerEnv> | undefined;

export function getEnv() {
  return (env ??= parseServerEnv(process.env));
}
