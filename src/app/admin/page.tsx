"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, LogOut, Pencil, Plus, RefreshCw } from "lucide-react";
import {
  FLOORS,
  STATUS_META,
  STATUSES,
  TOWERS,
  inr,
  type Booking,
  type ChannelPartner,
  type Lead,
  type RelationshipManager,
  type Unit,
  type UnitStatus,
} from "@/lib/inventory";

type Data = { units: Unit[]; bookings: Booking[]; leads: Lead[]; bookingAmount: number; rms: RelationshipManager[]; partners: ChannelPartner[] };
type Tab = "Units" | "Bookings" | "Leads" | "Team & partners" | "Settings";

const json = (method: string, body?: unknown) => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: body ? JSON.stringify(body) : undefined,
});
const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });

export default function AdminPage() {
  const [data, setData] = useState<Data | null>(null);
  const [auth, setAuth] = useState<"checking" | "in" | "out">("checking");
  const [tab, setTab] = useState<Tab>("Units");

  const load = useCallback(async () => {
    const r = await fetch("/api/admin/data", { cache: "no-store" });
    if (r.status === 401) return setAuth("out");
    setData(await r.json());
    setAuth("in");
  }, []);

  useEffect(() => {
    const first = setTimeout(load, 0);
    const t = setInterval(load, 8000);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, [load]);

  if (auth === "checking") return <div className="min-h-[70vh]" />;
  if (auth === "out" || !data) return <Login onDone={load} />;

  const collected = data.bookings.reduce((s, b) => s + b.amountPaid, 0);
  const stats: [string, string][] = [
    ["Available units", String(data.units.filter((u) => u.status === "available").length)],
    ["Booked online", String(data.bookings.length)],
    ["Token collected", inr(collected)],
    ["Leads", String(data.leads.length)],
  ];

  return (
    <div className="bg-mist min-h-screen pb-16">
      <div className="bg-navy text-white">
        <div className="mx-auto max-w-[1280px] px-4 md:px-6 py-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[12px] tracking-[0.3em] uppercase text-white/65">Trident Lake Park</p>
              <h1 className="text-[30px] uppercase">Admin panel</h1>
            </div>
            <div className="flex gap-2">
              <button className="btn btn-light !py-2 !text-[12.5px]" onClick={load}>
                <RefreshCw size={14} /> Refresh
              </button>
              <button
                className="btn btn-light !py-2 !text-[12.5px]"
                onClick={async () => {
                  await fetch("/api/admin/login", { method: "DELETE" });
                  setAuth("out");
                }}
              >
                <LogOut size={14} /> Sign out
              </button>
            </div>
          </div>
          <dl className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3">
            {stats.map(([k, v]) => (
              <div key={k} className="bg-white/[0.07] border border-white/15 rounded-[5px] px-4 py-3">
                <dt className="text-[11px] uppercase tracking-[0.12em] text-white/60">{k}</dt>
                <dd className="font-display text-[24px]">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="mx-auto max-w-[1280px] px-4 md:px-6 mt-6">
        <div className="flex gap-1 border-b border-line mb-6 overflow-x-auto">
          {(["Units", "Bookings", "Leads", "Team & partners", "Settings"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-5 py-3 font-display uppercase text-[14px] tracking-[0.05em] border-b-2 -mb-px transition-colors ${
                tab === t ? "border-green text-navy" : "border-transparent text-muted hover:text-navy"
              }`}
            >
              {t}
              {t === "Bookings" && ` (${data.bookings.length})`}
              {t === "Leads" && ` (${data.leads.length})`}
            </button>
          ))}
        </div>

        {tab === "Units" && <UnitsTab units={data.units} bookings={data.bookings} reload={load} />}
        {tab === "Bookings" && <BookingsTab bookings={data.bookings} />}
        {tab === "Leads" && <LeadsTab leads={data.leads} />}
        {tab === "Team & partners" && <TeamTab rms={data.rms} partners={data.partners} reload={load} />}
        {tab === "Settings" && <SettingsTab bookingAmount={data.bookingAmount} reload={load} />}
      </div>
    </div>
  );
}

function Login({ onDone }: { onDone: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = await fetch("/api/admin/login", json("POST", { password }));
    if (r.ok) onDone();
    else setError("Wrong password. It is set as ADMIN_PASSWORD in the .env.local file.");
  };

  return (
    <div className="min-h-[70vh] grid place-items-center px-4 bg-mist">
      <form onSubmit={submit} className="w-full max-w-[380px] bg-white shadow-card rounded-[6px] p-8">
        <h1 className="text-[26px] uppercase mb-1">Admin sign in</h1>
        <p className="text-[13.5px] text-muted mb-6">Manage units, bookings and leads.</p>
        <label className="block mb-4">
          <span className="label">Password</span>
          <input className="field" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus />
        </label>
        {error && <p className="text-[13px] text-[#b23b3b] mb-4">{error}</p>}
        <button className="btn btn-solid w-full">Sign in</button>
      </form>
    </div>
  );
}

function UnitsTab({ units, bookings, reload }: { units: Unit[]; bookings: Booking[]; reload: () => Promise<void> }) {
  const [tower, setTower] = useState<string>(TOWERS[0].id);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const selected = units.find((u) => u.id === selectedId);
  const booking = selected && bookings.find((b) => b.unitId === selected.id);
  const floors = Array.from({ length: FLOORS }, (_, i) => FLOORS - i);

  const setStatus = async (id: string, status: UnitStatus) => {
    setBusy(true);
    await fetch(`/api/admin/units/${id}`, json("PATCH", { status }));
    await reload();
    setBusy(false);
  };

  return (
    <div className="grid lg:grid-cols-[1fr_340px] gap-6 items-start">
      <div className="bg-white shadow-card rounded-[4px] p-5">
        <div className="flex flex-wrap items-center gap-3 mb-5">
          {TOWERS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTower(t.id)}
              className={`px-3.5 py-1.5 text-[13px] rounded-[4px] border ${tower === t.id ? "bg-navy border-navy text-white" : "border-line hover:border-navy"}`}
            >
              {t.name}
            </button>
          ))}
          <span className="ml-auto flex flex-wrap gap-x-4 gap-y-1 text-[12px]">
            {STATUSES.map((s) => (
              <span key={s} className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-[2px] border" style={{ background: STATUS_META[s].fill, borderColor: STATUS_META[s].stroke }} />
                {STATUS_META[s].label}
              </span>
            ))}
          </span>
        </div>
        <div className="space-y-1.5">
          {floors.map((f) => (
            <div key={f} className="grid grid-cols-[40px_repeat(4,1fr)] gap-1.5 items-center">
              <span className="text-[11.5px] font-semibold text-muted">{f}F</span>
              {units
                .filter((u) => u.tower === tower && u.floor === f)
                .map((u) => {
                  const st = STATUS_META[u.status];
                  const on = u.id === selectedId;
                  return (
                    <button
                      key={u.id}
                      onClick={() => setSelectedId(u.id)}
                      className={`h-10 rounded-[3px] border text-[12.5px] font-semibold transition-shadow ${on ? "ring-2 ring-navy ring-offset-1" : "hover:shadow-md"}`}
                      style={{ background: st.fill, borderColor: st.stroke, color: st.text }}
                    >
                      {u.number}
                    </button>
                  );
                })}
            </div>
          ))}
        </div>
      </div>

      <aside className="bg-white shadow-card rounded-[4px] p-6 lg:sticky lg:top-[96px]">
        {selected ? (
          <>
            <p className="text-[11px] uppercase tracking-[0.18em] text-muted">
              {selected.type} · {selected.area} sq. ft. · Floor {selected.floor}
            </p>
            <h2 className="text-[28px] mb-1">Unit {selected.id}</h2>
            <p className="text-[13.5px] mb-5">
              Current status: <b style={{ color: STATUS_META[selected.status].text }}>{STATUS_META[selected.status].label}</b>
            </p>

            {booking && (
              <div className="mb-5 p-4 bg-mist rounded-[4px] text-[13px] space-y-1">
                <p className="label !mb-1">Booked online</p>
                <p>
                  <b>{inr(booking.amountPaid)}</b> received from <b>{booking.name}</b>
                </p>
                <p className="text-muted">
                  +91 {booking.phone} · {booking.id} · {when(booking.createdAt)}
                </p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 mb-4">
              <button className="btn btn-green !text-[13px]" disabled={busy || selected.status === "available"} onClick={() => setStatus(selected.id, "available")}>
                Make available
              </button>
              <button className="btn !text-[13px]" disabled={busy || selected.status === "unavailable"} onClick={() => setStatus(selected.id, "unavailable")}>
                Make unavailable
              </button>
            </div>
            <label className="block">
              <span className="label">Or set any status</span>
              <select className="field" value={selected.status} disabled={busy} onChange={(e) => setStatus(selected.id, e.target.value as UnitStatus)}>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {STATUS_META[s].label}
                  </option>
                ))}
              </select>
            </label>
            {booking && (selected.status === "booked" || selected.status === "sold") && (
              <p className="mt-3 text-[12px] text-muted">
                This unit has a paid booking. Making it available puts it back on sale; the booking record stays under Bookings.
              </p>
            )}
          </>
        ) : (
          <p className="text-[13.5px] text-muted text-center py-8">Select a unit to change its availability. Changes show on the website within a few seconds.</p>
        )}
      </aside>
    </div>
  );
}

function Table({ head, rows, empty }: { head: string[]; rows: React.ReactNode[][]; empty: string }) {
  if (!rows.length) return <p className="bg-white shadow-card rounded-[4px] p-10 text-center text-muted">{empty}</p>;
  return (
    <div className="bg-white shadow-card rounded-[4px] overflow-x-auto">
      <table className="w-full text-[13.5px] whitespace-nowrap">
        <thead>
          <tr className="border-b border-line text-left text-[11px] uppercase tracking-[0.08em] text-muted">
            {head.map((h) => (
              <th key={h} className="px-4 py-3 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-line last:border-0 hover:bg-mist">
              {r.map((c, j) => (
                <td key={j} className="px-4 py-2.5">
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function exportCsv(name: string, head: string[], rows: (string | number)[][]) {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const csv = [head, ...rows].map((r) => r.map(esc).join(",")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

function ExportButton({ onClick }: { onClick: () => void }) {
  return (
    <div className="flex justify-end mb-3">
      <button className="btn !py-1.5 !text-[12.5px] bg-white" onClick={onClick}>
        <Download size={14} /> Export CSV
      </button>
    </div>
  );
}

function BookingsTab({ bookings }: { bookings: Booking[] }) {
  const head = ["Booking ID", "Unit", "Received from", "Mobile", "Email", "Booked through", "Relationship manager", "Token received", "Method", "Transaction ref.", "Net payable", "Date"];
  return (
    <>
      <ExportButton
        onClick={() =>
          exportCsv(
            "lakepark-bookings.csv",
            head,
            bookings.map((b) => [
              b.id,
              b.unitId,
              b.name,
              b.phone + (b.phoneVerified ? " (OTP verified)" : ""),
              b.email,
              b.partnerName || "Direct",
              b.rmName,
              b.amountPaid,
              b.method,
              b.txnId,
              b.total,
              b.createdAt,
            ]),
          )
        }
      />
      <Table
        head={head}
        empty="No bookings yet. A booking appears here as soon as a buyer pays the token amount."
        rows={bookings.map((b) => [
          <b key="id" className="text-navy">{b.id}</b>,
          b.unitId,
          <b key="n">{b.name}</b>,
          <span key="m">
            +91 {b.phone}
            {b.phoneVerified && <span className="ml-1.5 text-[11px] font-semibold text-green-dark">✓ OTP</span>}
          </span>,
          b.email,
          b.partnerName || <span key="d" className="text-muted">Direct</span>,
          b.rmName || <span key="r" className="text-muted">—</span>,
          <b key="a" className="text-green-dark">{inr(b.amountPaid)}</b>,
          b.method,
          b.txnId,
          inr(b.total),
          when(b.createdAt),
        ])}
      />
    </>
  );
}

function LeadsTab({ leads }: { leads: Lead[] }) {
  const head = ["Date", "Name", "Mobile", "Email", "Source", "Unit", "Message"];
  return (
    <>
      <ExportButton
        onClick={() =>
          exportCsv(
            "lakepark-leads.csv",
            head,
            leads.map((l) => [l.createdAt, l.name, l.phone, l.email, l.source, l.unitId, l.message]),
          )
        }
      />
      <Table
        head={head}
        empty="No leads yet. Enquiries and started bookings are saved here."
        rows={leads.map((l) => [when(l.createdAt), <b key="n">{l.name}</b>, `+91 ${l.phone}`, l.email, l.source, l.unitId, l.message])}
      />
    </>
  );
}

function SettingsTab({ bookingAmount, reload }: { bookingAmount: number; reload: () => Promise<void> }) {
  const [value, setValue] = useState(String(bookingAmount));
  const [msg, setMsg] = useState("");

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = await fetch("/api/admin/settings", json("PATCH", { bookingAmount: value }));
    setMsg(r.ok ? "Saved. New bookings will use this amount." : (await r.json()).error);
    if (r.ok) await reload();
  };

  return (
    <form onSubmit={save} className="bg-white shadow-card rounded-[4px] p-6 max-w-[460px]">
      <h2 className="text-[22px] uppercase mb-1">Token amount</h2>
      <p className="text-[13.5px] text-muted mb-5">The fixed amount a buyer pays online to book any unit. Currently {inr(bookingAmount)}.</p>
      <label className="block mb-4">
        <span className="label">Amount in ₹</span>
        <input className="field" inputMode="numeric" value={value} onChange={(e) => setValue(e.target.value.replace(/\D/g, ""))} />
      </label>
      {msg && <p className="text-[13px] mb-4">{msg}</p>}
      <button className="btn btn-solid">Save</button>
    </form>
  );
}

type Person = { id?: number; name: string; phone: string; email: string; firm: string; rera: string; active: boolean };
const blank: Person = { name: "", phone: "", email: "", firm: "", rera: "", active: true };

function TeamTab({ rms, partners, reload }: { rms: RelationshipManager[]; partners: ChannelPartner[]; reload: () => Promise<void> }) {
  return (
    <div className="grid xl:grid-cols-2 gap-6 items-start">
      <PeopleList
        kind="rm"
        title="Relationship managers"
        sub="Buyers pick their RM from this list on the booking form. Switch someone off when they leave; past bookings keep their name."
        cols={[
          ["name", "Name *"],
          ["phone", "Mobile"],
          ["email", "Email"],
        ]}
        people={rms.map((r) => ({ ...blank, ...r }))}
        reload={reload}
      />
      <PeopleList
        kind="partner"
        title="Channel partners"
        sub="Brokers a buyer can say they are booking through. Only active partners appear on the booking form."
        cols={[
          ["name", "Contact name *"],
          ["firm", "Firm"],
          ["rera", "RERA no."],
          ["phone", "Mobile"],
        ]}
        people={partners.map((p) => ({ ...blank, ...p }))}
        reload={reload}
      />
    </div>
  );
}

function PeopleList({
  kind,
  title,
  sub,
  cols,
  people,
  reload,
}: {
  kind: "rm" | "partner";
  title: string;
  sub: string;
  cols: [keyof Person, string][];
  people: Person[];
  reload: () => Promise<void>;
}) {
  const [form, setForm] = useState<Person | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const save = async (p: Person) => {
    setBusy(true);
    const r = await fetch("/api/admin/team", json(p.id ? "PATCH" : "POST", { ...p, kind }));
    setBusy(false);
    if (!r.ok) return setError((await r.json().catch(() => ({}))).error ?? "Could not save.");
    setError("");
    setForm(null);
    await reload();
  };

  return (
    <section className="bg-white shadow-card rounded-[4px] p-6">
      <div className="flex items-start justify-between gap-4 mb-1">
        <h2 className="text-[22px] uppercase">{title}</h2>
        {!form && (
          <button className="btn btn-solid !py-1.5 !text-[12.5px]" onClick={() => setForm({ ...blank })}>
            <Plus size={14} /> Add
          </button>
        )}
      </div>
      <p className="text-[13px] text-muted mb-5">{sub}</p>

      {form && (
        <form
          className="mb-6 p-4 bg-mist rounded-[4px]"
          onSubmit={(e) => {
            e.preventDefault();
            save(form);
          }}
        >
          <div className="grid sm:grid-cols-2 gap-3">
            {cols.map(([key, label]) => (
              <label key={key}>
                <span className="label">{label}</span>
                <input
                  className="field bg-white"
                  value={String(form[key])}
                  inputMode={key === "phone" ? "numeric" : undefined}
                  maxLength={key === "phone" ? 10 : 120}
                  onChange={(e) => setForm({ ...form, [key]: key === "phone" ? e.target.value.replace(/\D/g, "") : e.target.value })}
                  autoFocus={key === "name"}
                />
              </label>
            ))}
          </div>
          <label className="mt-3 flex items-center gap-2 text-[13px]">
            <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="size-4 accent-[#169e49]" />
            Active (shown on the booking form)
          </label>
          {error && <p className="text-[13px] text-[#b23b3b] mt-3">{error}</p>}
          <div className="mt-4 flex gap-2">
            <button className="btn btn-solid !py-1.5 !text-[12.5px]" disabled={busy}>
              {form.id ? "Save changes" : "Add"}
            </button>
            <button
              type="button"
              className="btn !py-1.5 !text-[12.5px] bg-white"
              onClick={() => {
                setForm(null);
                setError("");
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {people.length ? (
        <ul className="divide-y divide-line">
          {people.map((p) => (
            <li key={p.id} className={`flex items-center gap-3 py-3 ${p.active ? "" : "opacity-55"}`}>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-[14px] truncate">
                  {p.name}
                  {kind === "partner" && p.firm && <span className="font-normal text-muted"> · {p.firm}</span>}
                </p>
                <p className="text-[12.5px] text-muted truncate">
                  {[p.phone && `+91 ${p.phone}`, kind === "rm" ? p.email : p.rera && `RERA ${p.rera}`].filter(Boolean).join(" · ") || "No contact details"}
                </p>
              </div>
              <button
                className={`text-[11.5px] uppercase tracking-[0.06em] px-2.5 py-1 rounded-full border ${p.active ? "border-green text-green-dark" : "border-line text-muted"}`}
                disabled={busy}
                onClick={() => save({ ...p, active: !p.active })}
                title={p.active ? "Click to hide from the booking form" : "Click to show on the booking form"}
              >
                {p.active ? "Active" : "Off"}
              </button>
              <button className="p-2 text-muted hover:text-navy" aria-label={`Edit ${p.name}`} onClick={() => setForm({ ...p })}>
                <Pencil size={15} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-[13.5px] text-muted text-center py-6">None added yet.</p>
      )}
    </section>
  );
}
