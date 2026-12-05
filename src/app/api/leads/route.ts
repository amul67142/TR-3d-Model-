import { createLead } from "@/lib/db";

const str = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const lead = {
    name: str(b.name),
    phone: str(b.phone, 10),
    email: str(b.email),
    message: str(b.message, 1000),
    source: str(b.source, 60) || "Website",
    unitId: str(b.unitId, 20),
  };
  if (lead.name.length < 2 || !/^[6-9]\d{9}$/.test(lead.phone))
    return Response.json({ error: "Please enter your name and a valid 10-digit mobile number." }, { status: 400 });
  await createLead(lead);
  return Response.json({ ok: true });
}
