import { isAdmin, unauthorized } from "@/lib/admin-auth";
import { savePartner, saveRm } from "@/lib/db";

const str = (v: unknown, max = 120) => (typeof v === "string" ? v.trim().slice(0, max) : "");

// Add (no id) or update (with id) a relationship manager or a channel partner.
async function save(req: Request) {
  if (!(await isAdmin())) return unauthorized();
  const b = await req.json().catch(() => ({}));
  const id = b.id == null ? undefined : Number(b.id);
  const name = str(b.name);
  const phone = str(b.phone, 10);
  if (name.length < 2) return Response.json({ error: "Enter a name." }, { status: 400 });
  if (phone && !/^[6-9]\d{9}$/.test(phone)) return Response.json({ error: "Mobile must be 10 digits." }, { status: 400 });
  const active = b.active !== false;
  let ok: boolean;
  if (b.kind === "rm") {
    const email = str(b.email);
    if (email && !/^\S+@\S+\.\S+$/.test(email)) return Response.json({ error: "Enter a valid email." }, { status: 400 });
    ok = await saveRm({ id, name, phone, email, active });
  } else if (b.kind === "partner") {
    ok = await savePartner({ id, name, phone, firm: str(b.firm), rera: str(b.rera, 40).toUpperCase(), active });
  } else return Response.json({ error: "Unknown list." }, { status: 400 });
  if (!ok) return Response.json({ error: "Not found." }, { status: 404 });
  return Response.json({ ok: true });
}

export const POST = save;
export const PATCH = save;
