import { isAdmin, unauthorized } from "@/lib/admin-auth";
import { setBookingAmount } from "@/lib/db";

export async function PATCH(req: Request) {
  if (!(await isAdmin())) return unauthorized();
  const { bookingAmount } = await req.json().catch(() => ({}));
  const n = Math.round(Number(bookingAmount));
  if (!Number.isFinite(n) || n < 1000 || n > 5e7)
    return Response.json({ error: "Enter an amount between ₹1,000 and ₹5 Cr." }, { status: 400 });
  await setBookingAmount(n);
  return Response.json({ ok: true });
}
