import { releaseHold } from "@/lib/db";

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

// The buyer left the booking: the unit goes back on sale at once instead of waiting out the hold.
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const unitId = str(b.unitId, 20);
  const token = str(b.token, 64);
  if (unitId && token) await releaseHold(unitId, token);
  return Response.json({ ok: true });
}
