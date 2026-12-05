import { isAdmin, unauthorized } from "@/lib/admin-auth";
import { setUnitStatus } from "@/lib/db";
import { STATUSES, type UnitStatus } from "@/lib/inventory";

export async function PATCH(req: Request, ctx: RouteContext<"/api/admin/units/[id]">) {
  if (!(await isAdmin())) return unauthorized();
  const { id } = await ctx.params;
  const { status } = await req.json().catch(() => ({}));
  if (!STATUSES.includes(status as UnitStatus)) return Response.json({ error: "Unknown status" }, { status: 400 });
  if (!(await setUnitStatus(id, status))) return Response.json({ error: "Unit not found" }, { status: 404 });
  return Response.json({ ok: true });
}
