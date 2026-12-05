import { randomUUID } from "node:crypto";
import { holdUnit } from "@/lib/db";

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

// The booking page holds its unit while the buyer fills in the form and pays. A buyer who reloads
// sends the token they were given, so they keep the hold they already have.
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const unitId = str(b.unitId, 20);
  if (!unitId) return Response.json({ error: "No unit given." }, { status: 400 });
  const token = str(b.token, 64) || randomUUID();
  const r = await holdUnit(unitId, token);
  if (!r.until) return Response.json({ error: r.error, busyUntil: r.busyUntil ?? null, now: Date.now() }, { status: 409 });
  return Response.json({ token, until: r.until, now: Date.now() });
}
