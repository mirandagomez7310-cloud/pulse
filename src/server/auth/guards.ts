import { HttpError } from "../http/handler";
import { findMonitor } from "../monitors/repository";
import { auth } from "./config";

export async function requireUser() {
  const session = await auth();
  if (!session?.user?.id) throw new HttpError("UNAUTHORIZED", "Sign in required.");
  return session.user;
}

export async function requireWritableUser() {
  const user = await requireUser();
  if (user.isDemo) throw new HttpError("FORBIDDEN", "Demo accounts are read-only.");
  return user;
}

export async function requireOwnedMonitor(userId: string, monitorId: string) {
  const monitor = await findMonitor(userId, monitorId);
  if (!monitor) throw new HttpError("NOT_FOUND", "Monitor not found.");
  return monitor;
}
