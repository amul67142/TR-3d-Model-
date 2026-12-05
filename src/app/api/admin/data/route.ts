import { isAdmin, unauthorized } from "@/lib/admin-auth";
import { getBookingAmount, listBookings, listLeads, listPartners, listRms, listUnits } from "@/lib/db";

export async function GET() {
  if (!(await isAdmin())) return unauthorized();
  return Response.json({
    units: await listUnits(),
    bookings: await listBookings(),
    leads: await listLeads(),
    bookingAmount: await getBookingAmount(),
    rms: await listRms(),
    partners: await listPartners(),
  });
}
