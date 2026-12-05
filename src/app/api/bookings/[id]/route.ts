import { getBooking, getUnit } from "@/lib/db";

export async function GET(_req: Request, ctx: RouteContext<"/api/bookings/[id]">) {
  const { id } = await ctx.params;
  const booking = await getBooking(id);
  if (!booking) return Response.json({ error: "Booking not found" }, { status: 404 });
  return Response.json({ booking, unit: await getUnit(booking.unitId) });
}
