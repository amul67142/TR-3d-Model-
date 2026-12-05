import { checkPassword, endSession, startSession } from "@/lib/admin-auth";

export async function POST(req: Request) {
  const { password } = await req.json().catch(() => ({}));
  if (!checkPassword(password)) return Response.json({ error: "Wrong password" }, { status: 401 });
  await startSession();
  return Response.json({ ok: true });
}

export async function DELETE() {
  await endSession();
  return Response.json({ ok: true });
}
