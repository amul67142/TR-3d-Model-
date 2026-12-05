import { connection } from "next/server";
import { listPartners, listRms } from "@/lib/db";

// What the booking form's dropdowns offer: active entries only, and no contact details.
export async function GET() {
  await connection(); // always read the live database
  return Response.json({
    rms: (await listRms(true)).map(({ id, name }) => ({ id, name })),
    partners: (await listPartners(true)).map(({ id, name, firm }) => ({ id, name, firm })),
  });
}
