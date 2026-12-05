import { connection } from "next/server";
import { getBookingAmount, listUnits } from "@/lib/db";
import { costSheet } from "@/lib/inventory";

export async function GET() {
  await connection(); // always read the live database
  // total: the all-in price from the cost sheet, so the 3D viewer can show it without its own copy of the pricing.
  const units = (await listUnits()).map((u) => ({ ...u, total: costSheet(u).total }));
  return Response.json({ units, bookingAmount: await getBookingAmount() });
}
