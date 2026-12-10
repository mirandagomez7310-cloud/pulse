import { getDb } from "../db/client";
import type { Prisma } from "../db/generated/client";
import type { CreateMonitor, ListMonitors, UpdateMonitor } from "./schemas";

export function findMonitor(userId: string, id: string) {
  return getDb().monitor.findUnique({ where: { userId, id } });
}

export function insertMonitor(userId: string, data: CreateMonitor) {
  return getDb().monitor.create({ data: { ...data, userId } });
}

export function updateMonitor(userId: string, id: string, data: UpdateMonitor) {
  return getDb().monitor.update({ where: { userId, id }, data });
}

export function deleteMonitor(userId: string, id: string) {
  return getDb().monitor.delete({ where: { userId, id } });
}

export async function listMonitors(userId: string, query: ListMonitors) {
  const { q, status, paused, page, pageSize, order, sort } = query;
  const where: Prisma.MonitorWhereInput = { userId, status, paused };
  if (q) {
    const contains = q.replace(/[\\%_]/g, "\\$&");
    where.OR = [
      { name: { contains, mode: "insensitive" } },
      { url: { contains, mode: "insensitive" } },
    ];
  }
  const db = getDb();
  const [items, total] = await db.$transaction([
    db.monitor.findMany({
      where,
      orderBy: [{ [sort]: order }, { id: "asc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    db.monitor.count({ where }),
  ], { isolationLevel: "RepeatableRead" });
  return { items, page, pageSize, total };
}
