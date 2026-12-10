import { handle, readJson } from "@/server/http/handler";
import { ok } from "@/server/http/response";
import * as monitors from "@/server/monitors/service";

type Context = { params: Promise<{ id: string }> };

export const GET = handle(async (_request, context: Context) => {
  const user = await monitors.monitorUser(false);
  return ok(await monitors.read(user.id, (await context.params).id));
});

export const PATCH = handle(async (request, context: Context) => {
  const user = await monitors.monitorUser(true);
  const { id } = await context.params;
  await monitors.read(user.id, id);
  return ok(await monitors.update(user.id, id, await readJson(request)));
});

export const DELETE = handle(async (_request, context: Context) => {
  const user = await monitors.monitorUser(true);
  await monitors.remove(user.id, (await context.params).id);
  return new Response(null, { status: 204 });
});
