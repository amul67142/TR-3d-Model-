// One-time copy of the local database (data/parktown.db) into the hosted Supabase Postgres database.
//
//   node --env-file=.env.vercel scripts/copy-db-to-postgres.mjs [--with-bookings]
//
// Open the hosted site once first: that creates the tables and the 608 units. This script then
// copies unit statuses (sold / hold), settings and the team lists. Leads and bookings, and the
// 'booked' status that goes with them, are copied only with --with-bookings (local ones are usually
// test entries). Rows already there are kept, so running it twice does no harm.
import { createClient } from "@libsql/client";
import postgres from "postgres";

const raw = process.env.DATABASE_URL || process.env.POSTGRES_URL;
if (!raw) throw new Error("Set DATABASE_URL (or POSTGRES_URL) first.");
const url = new URL(raw);
url.search = "";
const pg = postgres(url.toString(), { ssl: "require", prepare: false, max: 1 });
const local = createClient({ url: "file:data/parktown.db" });
const withBookings = process.argv.includes("--with-bookings");

async function rowsOf(table) {
  const rs = await local.execute(`SELECT * FROM ${table}`);
  return rs.rows.map((r) => Object.fromEntries(rs.columns.map((c, i) => [c, r[i]])));
}

try {
  const [{ n }] = await pg`SELECT COUNT(*)::int AS n FROM units`;
  if (!n) throw new Error("The hosted tables are empty: open the hosted site once, then run this again.");

  let changed = 0;
  for (const u of await rowsOf("units")) {
    if (u.status === "booked" && !withBookings) continue;
    changed += (await pg`UPDATE units SET status = ${u.status} WHERE id = ${u.id} AND status <> ${u.status}`).count;
  }
  console.log(`units: ${changed} statuses updated`);

  for (const s of await rowsOf("settings"))
    await pg`INSERT INTO settings (key, value) VALUES (${s.key}, ${s.value}) ON CONFLICT (key) DO UPDATE SET value = excluded.value`;
  console.log("settings: copied");

  for (const table of withBookings ? ["rms", "partners", "leads", "bookings"] : ["rms", "partners"]) {
    const rows = await rowsOf(table);
    if (rows.length) await pg`INSERT INTO ${pg(table)} ${pg(rows)} ON CONFLICT DO NOTHING`;
    if (table !== "bookings") await pg.unsafe(`SELECT setval(pg_get_serial_sequence('${table}', 'id'), GREATEST((SELECT MAX(id) FROM ${table}), 1))`);
    console.log(`${table}: ${rows.length} rows`);
  }
  console.log("done");
} finally {
  await pg.end();
}
