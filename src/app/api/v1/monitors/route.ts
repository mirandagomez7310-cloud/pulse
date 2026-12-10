import { handle, readJson } from "@/server/http/handler";
import { ok } from "@/server/http/response";
import * as monitors from "@/server/monitors/service";

export const GET = handle(async (request) => {
  const { id } = await monitors.monitorUser(false);
  return ok(await monitors.list(id, new URL(request.url).searchParams));
});

export const POST = handle(async (request) => {
  const { id } = await monitors.monitorUser(true);
  return ok(await monitors.create(id, await readJson(request)), { status: 201 });
});
