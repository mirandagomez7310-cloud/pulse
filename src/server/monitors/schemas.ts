import { z } from "zod";
import { MonitorMethod, MonitorStatus } from "../db/generated/enums";

const url = z.string().max(2048).url().refine((value) => {
  const parsed = URL.parse(value);
  // TODO(F3): validate resolved public IPs before storing or requesting the endpoint.
  return !!parsed && ["http:", "https:"].includes(parsed.protocol) && !parsed.username && !parsed.password;
}, "Use an HTTP(S) URL without credentials.");

const monitorFields = z.object({
  name: z.string().trim().min(1).max(80),
  url,
  method: z.enum(MonitorMethod),
  intervalSec: z.number().int().min(30).max(3600),
  timeoutMs: z.number().int().min(1000).max(30000).optional(),
  expectedStatus: z.number().int().min(100).max(599).optional(),
  latencyThresholdMs: z.number().int().positive().max(2147483647).optional(),
  paused: z.boolean().optional(),
}).strict();

export const createMonitorSchema = monitorFields;
export const updateMonitorSchema = monitorFields.partial().refine(
  (body) => Object.keys(body).length > 0,
  "Provide at least one field to update.",
);

export const listMonitorsSchema = z.object({
  q: z.string().trim().max(2048).optional(),
  status: z.enum(MonitorStatus).optional(),
  paused: z.enum(["true", "false"]).transform((value) => value === "true").optional(),
  sort: z.enum(["createdAt", "name", "status"]).default("createdAt"),
  order: z.enum(["asc", "desc"]).default("desc"),
  page: z.coerce.number().int().min(1).max(Math.floor(2147483647 / 50)).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
}).strict();

export type CreateMonitor = z.infer<typeof createMonitorSchema>;
export type UpdateMonitor = z.infer<typeof updateMonitorSchema>;
export type ListMonitors = z.infer<typeof listMonitorsSchema>;
