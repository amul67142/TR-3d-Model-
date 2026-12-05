import { isMobile, sendOtp } from "@/lib/otp";

export async function POST(req: Request) {
  const { phone } = await req.json().catch(() => ({}));
  if (!isMobile(phone)) return Response.json({ error: "Enter a 10-digit mobile number first." }, { status: 400 });
  const r = await sendOtp(phone);
  if (r.error) return Response.json(r, { status: 429 });
  return Response.json({ ok: true, demoCode: r.demoCode });
}
