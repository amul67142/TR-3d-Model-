import { isMobile, verifyOtp } from "@/lib/otp";

export async function POST(req: Request) {
  const { phone, code } = await req.json().catch(() => ({}));
  if (!isMobile(phone) || typeof code !== "string") return Response.json({ error: "Enter the 6-digit code." }, { status: 400 });
  const r = await verifyOtp(phone, code.trim());
  if (!r.proof) return Response.json(r, { status: 400 });
  return Response.json(r);
}
