import { createBooking, getPartner, getRm } from "@/lib/db";
import { checkProof } from "@/lib/otp";
import { paymentPlans } from "@/lib/inventory";

const METHODS = ["UPI", "Card", "Net banking"];
const str = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

// Called after the (simulated) payment succeeds: stores who paid and marks the unit sold.
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const input = {
    unitId: str(b.unitId, 20),
    name: str(b.name),
    email: str(b.email),
    phone: str(b.phone, 10),
    pan: str(b.pan, 10).toUpperCase(),
    address: str(b.address, 400),
    city: str(b.city),
    coApplicant: str(b.coApplicant),
    planId: str(b.planId, 10),
    method: str(b.method, 20),
    phoneVerified: true,
    rmId: b.rmId ? Number(b.rmId) : null,
    partnerId: b.partnerId ? Number(b.partnerId) : null,
    holdToken: str(b.holdToken, 64),
  };
  if (
    input.name.length < 3 ||
    !/^\S+@\S+\.\S+$/.test(input.email) ||
    !/^[6-9]\d{9}$/.test(input.phone) ||
    !paymentPlans.some((p) => p.id === input.planId) ||
    !METHODS.includes(input.method)
  )
    return Response.json({ error: "Some booking details are missing or invalid." }, { status: 400 });

  if (!checkProof(input.phone, b.otpProof))
    return Response.json({ error: "Please verify your mobile number with the OTP again." }, { status: 400 });
  if (input.rmId != null && !(await getRm(input.rmId))?.active)
    return Response.json({ error: "The selected relationship manager is no longer listed. Please choose again." }, { status: 400 });
  if (input.partnerId != null && !(await getPartner(input.partnerId))?.active)
    return Response.json({ error: "The selected channel partner is no longer listed. Please choose again." }, { status: 400 });

  const { booking, error } = await createBooking(input);
  if (!booking) return Response.json({ error }, { status: 409 });
  return Response.json({ booking });
}
