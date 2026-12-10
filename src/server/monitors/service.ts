import { requireOwnedMonitor, requireUser, requireWritableUser } from "../auth/guards";
import { Prisma } from "../db/generated/client";
import { HttpError } from "../http/handler";
import { limitApi } from "../http/rate-limit";
import * as repository from "./repository";
import { createMonitorSchema, listMonitorsSchema, updateMonitorSchema } from "./schemas";

export async function monitorUser(writable: boolean) {
  const user = writable ? await requireWritableUser() : await requireUser();
  await limitApi(user.id, writable);
  return user;
}

export function list(userId: string, search: URLSearchParams) {
  return repository.listMonitors(userId, listMonitorsSchema.parse(Object.fromEntries(search)));
}

export function create(userId: string, data: unknown) {
  return repository.insertMonitor(userId, createMonitorSchema.parse(data));
}

export const read = requireOwnedMonitor;

async function mutate<T>(operation: Promise<T>) {
  try {
    return await operation;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      throw new HttpError("NOT_FOUND", "Monitor not found.");
    }
    throw error;
  }
}

export function update(userId: string, id: string, data: unknown) {
  return mutate(repository.updateMonitor(userId, id, updateMonitorSchema.parse(data)));
}

export async function remove(userId: string, id: string) {
  await mutate(repository.deleteMonitor(userId, id));
}
